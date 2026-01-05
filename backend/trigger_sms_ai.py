import os
import sys
import requests
import json
from dotenv import load_dotenv, find_dotenv

# Load environment variables
load_dotenv(find_dotenv())

VAPI_API_KEY = os.getenv("VAPI_API_KEY")
VAPI_ASSISTANT_ID = os.getenv("VAPI_ASSISTANT_ID")
VAPI_PHONE_NUMBER_ID = os.getenv("VAPI_PHONE_NUMBER_ID")
VAPI_URL = "https://api.vapi.ai/chat"

def trigger_sms_ai(phone_number):
    if not all([VAPI_API_KEY, VAPI_ASSISTANT_ID, VAPI_PHONE_NUMBER_ID]):
        print("Error: Missing one or more required environment variables (VAPI_API_KEY, VAPI_ASSISTANT_ID, VAPI_PHONE_NUMBER_ID).")
        return

    headers = {
        "Authorization": f"Bearer {VAPI_API_KEY}",
        "Content-Type": "application/json"
    }

    payload = {
        "assistantId": VAPI_ASSISTANT_ID,
        "input": "Hi", # Trigger the conversation
        "transport": {
            "type": "twilio.sms",
            "phoneNumberId": VAPI_PHONE_NUMBER_ID,
            "customer": {
                "number": phone_number
            }
        }
    }

    try:
        response = requests.post(VAPI_URL, headers=headers, json=payload)
        response.raise_for_status()
        print(f"Success! SMS AI triggered for {phone_number}.")
        print(json.dumps(response.json(), indent=2))
    except requests.exceptions.HTTPError as e:
        print(f"HTTP Error: {e}")
        if e.response is not None:
             print(f"Response: {e.response.text}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python trigger_sms_ai.py <phone_number>")
    else:
        target_number = sys.argv[1]
        trigger_sms_ai(target_number)
