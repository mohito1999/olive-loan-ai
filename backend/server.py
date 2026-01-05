import os
import json
import logging
from typing import List, Dict, Optional
from datetime import datetime

from fastapi import FastAPI, Request, HTTPException, BackgroundTasks
from pydantic import BaseModel
import requests
from dotenv import load_dotenv, find_dotenv
from openai import OpenAI

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Load environment variables
load_dotenv(find_dotenv())

# Configuration
SENDBLUE_API_KEY = os.getenv("SENDBLUE_API_KEY")
SENDBLUE_API_SECRET = os.getenv("SENDBLUE_API_SECRET")
# If you have a specific SendBlue number you bought/verified, put it here.
# Otherwise, for some trial accounts, it might be dynamic or you can leave it if the API allows.
SENDBLUE_NUMBER = os.getenv("SENDBLUE_NUMBER", "+15555555555") 

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")
SITE_URL = os.getenv("SITE_URL", "https://olive-loan.railway.app")
SITE_NAME = os.getenv("SITE_NAME", "Olive Loan AI")

MODEL_NAME = "minimax/minimax-m2.1"

# Initialize FastAPI
app = FastAPI()

# Initialize OpenAI Client for OpenRouter
client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=OPENROUTER_API_KEY,
)

# --- Session Manager (JSON File) ---
SESSION_FILE = "sessions.json"

class SessionManager:
    def __init__(self, filepath):
        self.filepath = filepath
        self._load()

    def _load(self):
        if os.path.exists(self.filepath):
            try:
                with open(self.filepath, 'r') as f:
                    self.data = json.load(f)
            except json.JSONDecodeError:
                self.data = {}
        else:
            self.data = {}

    def _save(self):
        with open(self.filepath, 'w') as f:
            json.dump(self.data, f, indent=2)

    def get_history(self, phone_number: str) -> List[Dict]:
        return self.data.get(phone_number, [])

    def add_message(self, phone_number: str, role: str, content: str):
        if phone_number not in self.data:
            self.data[phone_number] = []
            # Add System Prompt if new session
            system_prompt = self._load_system_prompt()
            if system_prompt:
                self.data[phone_number].append({"role": "system", "content": system_prompt})
        
        self.data[phone_number].append({"role": role, "content": content})
        self._save()

    def _load_system_prompt(self) -> str:
        try:
            # Assuming the prompt file is relative to this script
            prompt_path = os.path.join(os.path.dirname(__file__), "prompts", "sms_system_prompt.md")
            with open(prompt_path, 'r') as f:
                return f.read()
        except Exception as e:
            logger.error(f"Failed to load system prompt: {e}")
            return "You are a helpful assistant for Example Lending."

session_manager = SessionManager(SESSION_FILE)

# --- Helper Functions ---

def send_blue_message(to_number: str, content: str):
    """Sends a message via SendBlue API."""
    url = "https://api.sendblue.co/api/send-message"
    headers = {
        "sb-api-key-id": SENDBLUE_API_KEY,
        "sb-api-secret-key": SENDBLUE_API_SECRET,
        "Content-Type": "application/json"
    }
    payload = {
        "number": to_number,
        "content": content,
        "from_number": SENDBLUE_NUMBER, 
        # "send_style": "gentle" # Optional: make it feel more iMessage-y
    }
    
    try:
        response = requests.post(url, headers=headers, json=payload)
        response.raise_for_status()
        logger.info(f"Sent message to {to_number}: {content}")
        return response.json()
    except requests.exceptions.RequestException as e:
        logger.error(f"Error sending message to {to_number}: {e}")
        if e.response:
            logger.error(f"Response: {e.response.text}")
        raise

def process_ai_response(phone_number: str):
    """(Background Task) Gets AI response and sends it back."""
    history = session_manager.get_history(phone_number)
    
    try:
        completion = client.chat.completions.create(
            extra_headers={
                "HTTP-Referer": SITE_URL,
                "X-Title": SITE_NAME,
            },
            model=MODEL_NAME,
            messages=history
        )
        ai_reply = completion.choices[0].message.content
        
        # Update history
        session_manager.add_message(phone_number, "assistant", ai_reply)
        
        # Send SMS/iMessage
        send_blue_message(phone_number, ai_reply)
        
    except Exception as e:
        logger.error(f"Error generating/sending AI response: {e}")

# --- Endpoints ---

class StartConversationRequest(BaseModel):
    phone_number: str
    initial_message: Optional[str] = None

@app.post("/start-conversation")
async def start_conversation(request: StartConversationRequest, background_tasks: BackgroundTasks):
    """Manually trigger the first outbound message to a user."""
    
    # 1. Ensure a session exists (adds system prompt)
    # We pass a dummy user message or just initialize if empty
    # If we want the AI to start, we usually need to prompt it or send a canned message.
    # The prompt says: "1. Initial Reachout (Triggered automatically): 'Hi James...'"
    
    default_message = "Hi, this is Emily from Example Lending. You recently inquired about personal loan options. Are you still looking to fund a project or consolidate debt?"
    message_to_send = request.initial_message if request.initial_message else default_message
    
    # 2. Add to history
    # Note: We record this as "assistant" because WE (the agent) are sending it.
    session_manager.add_message(request.phone_number, "assistant", message_to_send)
    
    # 3. Send via SendBlue
    try:
        send_blue_message(request.phone_number, message_to_send)
        return {"status": "started", "to": request.phone_number, "message": message_to_send}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/webhook/sendblue")
async def sendblue_webhook(request: Request, background_tasks: BackgroundTasks):
    """Handle incoming messages from SendBlue."""
    try:
        data = await request.json()
        logger.info(f"Received Webhook: {data}")
        
        # --- CIRCUIT BREAKERS (Prevent Loops) ---
        
        # 1. Check for Outbound flag (SendBlue echoing our own sent message)
        is_outbound = data.get("is_outbound")
        if is_outbound is True:
            return {"status": "ignored_outbound"}

        from_number = data.get("from_number")  # The person texting us
        content = data.get("content")
        
        if not from_number or not content:
            return {"status": "ignored_no_data"}
            
        # 2. Strict Self-Check (If from_number is OUR number, ignore)
        # Note: Clean the number string to be safe (remove + or whitespace if comparing)
        if from_number == SENDBLUE_NUMBER: 
             return {"status": "ignored_self_echo"}

        # 3. System Message Filter (The "Killer" Fix)
        # Block known carrier/system messages that look like user text
        IGNORED_PHRASES = [
            "verified with Sendblue",
            "reply STOP",
            "service access denied",
            "message not delivered"
        ]
        if any(phrase.lower() in content.lower() for phrase in IGNORED_PHRASES):
            logger.warning(f"Ignored System Message from {from_number}: {content}")
            return {"status": "ignored_system_message"}

        # --- END CIRCUIT BREAKERS ---

        # 1. Update History with User's message
        # Check if session exists; if not, initiate it
        if not session_manager.get_history(from_number):
            # New Inbound Session
            session_manager.add_message(from_number, "system", session_manager._load_system_prompt())
            # Add a meta-instruction so the AI knows IT is responding to a user greeting
            # We don't want the AI to simulate the user, we want it to act as Emily responding.
            force_reply = "Required: The user has initiated the conversation. You MUST respond with this exact text: 'Hi, this is Emily from Example Lending. You recently inquired about personal loan options. Are you still looking to fund a project or consolidate debt?' Do not use emojis or Markdown."
            session_manager.add_message(from_number, "system", force_reply)
        
        session_manager.add_message(from_number, "user", content)
        
        # 2. Trigger AI Response in background (to return 200 OK quickly to webhook)
        background_tasks.add_task(process_ai_response, from_number)
        
        return {"status": "processing"}

    except Exception as e:
        logger.error(f"Webhook error: {e}")
        return {"status": "error", "detail": str(e)}

@app.get("/health")
def health_check():
    return {"status": "ok"}
