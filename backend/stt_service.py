from faster_whisper import WhisperModel
import os

class STTService:
    def __init__(self):
        print("Loading STT Model (CPU)...")
        # 'tiny' or 'base' is recommended for CPU real-time
        self.model = WhisperModel("base.en", device="cpu", compute_type="int8")

    def transcribe(self, audio_path):
        segments, _ = self.model.transcribe(audio_path, beam_size=1)
        text = " ".join([segment.text for segment in segments])
        return text.strip()