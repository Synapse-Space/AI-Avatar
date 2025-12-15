from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import shutil
import os
import requests
import uuid
from stt_service import STTService
from llm_service import LLMService

app = FastAPI()

# --- CONFIGURATION ---
# Get this from Tavus Developer Platform
TAVUS_API_KEY = "YOUR-TAVUS-API-KEY" 

# Avatar Configuration (Tavus uses Replica IDs)
REPLICA_ID = "YOUR-REPLICA-ID" # Example Replica ID
PERSONA_ID = "YOUR-PERSONA-ID"    # Example Persona ID (Optional, depends on setup)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

stt = STTService()
llm = LLMService(model_name="qwen2.5:1.5b")

@app.post("/start-session")
async def start_session():
    try:
        # 1. Create Conversation (Tavus)
        # Tavus handles the conversation flow end-to-end usually.
        url = "https://tavusapi.com/v2/conversations"
        headers = {
            "x-api-key": TAVUS_API_KEY,
            "Content-Type": "application/json"
        }
        body = {
            "replica_id": REPLICA_ID,
            # "persona_id": PERSONA_ID, # Uncomment if you have a specific persona
            "conversation_name": f"Session-{uuid.uuid4()}"
        }
        
        response = requests.post(url, headers=headers, json=body)
        
        if not response.ok:
            return JSONResponse(content={"error": "Tavus Session Failed", "details": response.text}, status_code=400)
            
        data = response.json()
        
        # Return connection info to frontend
        return JSONResponse(content={
            "conversation_id": data.get("conversation_id"),
            "conversation_url": data.get("conversation_url"),
            "status": data.get("status")
        })

    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

@app.post("/chat")
async def chat_endpoint(file: UploadFile = File(...)):
    # Note: If using Tavus in Full Conversational Mode, this endpoint might not be used
    # as Tavus handles listening and speaking internally. 
    # However, kept here for hybrid architectures or logging.
    
    # 1. Save Audio
    temp_audio = f"/tmp/{file.filename}"
    with open(temp_audio, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # 2. Transcribe (Local CPU)
    user_text = stt.transcribe(temp_audio)
    print(f"User: {user_text}")

    if not user_text:
        return {"response": ""}

    # 3. Generate Answer (Local Ollama)
    ai_text = llm.generate_response(user_text)
    print(f"AI: {ai_text}")

    # 4. Return TEXT (Frontend will send this to Avatar)
    return {"response": ai_text}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)