from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
import shutil
import os
from stt_service import STTService
from llm_service import LLMService
from tts_service import TTSService

app = FastAPI()

# Allow frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Services
stt = STTService()
llm = LLMService(model_name="qwen2.5:1.5b") # Ensure you pulled this in Ollama
tts = TTSService()

@app.post("/chat")
async def chat_endpoint(file: UploadFile = File(...)):
    # 1. Save upload
    temp_audio = f"/tmp/{file.filename}"
    with open(temp_audio, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # 2. Transcribe (STT)
    user_text = stt.transcribe(temp_audio)
    print(f"User said: {user_text}")

    if not user_text:
        return {"error": "No speech detected"}

    # 3. Generate Answer (LLM)
    ai_text = llm.generate_response(user_text)
    print(f"AI replied: {ai_text}")

    # 4. Generate Audio (TTS)
    audio_path = tts.generate_audio(ai_text)

    # 5. Return Audio + Text headers
    return FileResponse(audio_path, media_type="audio/wav", headers={"X-AI-Response": ai_text})

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)