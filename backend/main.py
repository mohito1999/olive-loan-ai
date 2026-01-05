import os
import requests
from typing import List, Optional
from fastapi import FastAPI, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = FastAPI(title="Olive Backend")

# CORS Configuration
origins = [
    "http://localhost:5173",  # Vite default port
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configuration from .env
VAPI_API_KEY = os.getenv("VAPI_API_KEY")
VAPI_ASSISTANT_ID = os.getenv("VAPI_ASSISTANT_ID")
VAPI_PHONE_NUMBER_ID = os.getenv("VAPI_PHONE_NUMBER_ID")
VAPI_BASE_URL = "https://api.vapi.ai"

# Models
class CallRequest(BaseModel):
    customer_number: str
    assistant_id: Optional[str] = None

class Assistant(BaseModel):
    id: str
    name: str

# Endpoints

@app.get("/api/assistants", response_model=List[Assistant])
async def get_assistants():
    """
    Returns a list of available assistants. 
    For MVP, returns the hardcoded assistant from .env.
    """
    if not VAPI_ASSISTANT_ID:
        return []
    
    # In a real app, we might fetch this from Vapi API or a DB.
    # For this demo, we verify against the env var.
    return [
        Assistant(id=VAPI_ASSISTANT_ID, name="Olive Main Agent")
    ]

@app.post("/api/initiate-call")
async def initiate_call(request: CallRequest):
    """
    Initiates an outbound phone call using Vapi.ai.
    """
    if not VAPI_API_KEY or not VAPI_PHONE_NUMBER_ID:
        raise HTTPException(status_code=500, detail="Vapi configuration missing on server.")

    assistant_id = request.assistant_id or VAPI_ASSISTANT_ID
    if not assistant_id:
         raise HTTPException(status_code=400, detail="Assistant ID is required.")

    payload = {
        "type": "outboundPhoneCall",
        "phoneNumberId": VAPI_PHONE_NUMBER_ID,
        "assistantId": assistant_id,
        "customer": {
            "number": request.customer_number
        }
    }

    headers = {
        "Authorization": f"Bearer {VAPI_API_KEY}",
        "Content-Type": "application/json"
    }

    try:
        response = requests.post(f"{VAPI_BASE_URL}/call", json=payload, headers=headers)
        response.raise_for_status()
        data = response.json()
        return {"id": data.get("id"), "status": "queued"} # Return call ID
    except requests.exceptions.RequestException as e:
        print(f"Error initiating call: {e}")
        error_detail = "Failed to initiate call."
        if e.response is not None:
             error_detail = f"Vapi API Error: {e.response.text}"
        raise HTTPException(status_code=500, detail=error_detail)

@app.get("/api/call/{call_id}")
async def get_call_status(call_id: str):
    """
    Retrieves the status of a call from Vapi.ai.
    """
    if not VAPI_API_KEY:
        raise HTTPException(status_code=500, detail="Vapi configuration missing.")

    headers = {
        "Authorization": f"Bearer {VAPI_API_KEY}",
    }

    try:
        response = requests.get(f"{VAPI_BASE_URL}/call/{call_id}", headers=headers)
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException as e:
        print(f"Error fetching call status: {e}")
         # If 404, maybe call doesn't exist yet or bad ID
        if e.response is not None and e.response.status_code == 404:
             raise HTTPException(status_code=404, detail="Call not found.")
        raise HTTPException(status_code=500, detail="Failed to fetch call status.")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
