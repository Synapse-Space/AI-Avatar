import subprocess
import os
import uuid

class TTSService:
    def __init__(self):
        base_dir = os.path.dirname(os.path.abspath(__file__))
        self.piper_path = os.path.join(base_dir, "piper", "piper")
        self.model_path = os.path.join(base_dir, "models", "en_US-ryan-medium.onnx")
        self.output_dir = "/tmp/avatar_audio"
        os.makedirs(self.output_dir, exist_ok=True)

    def generate_audio(self, text):
        filename = f"{uuid.uuid4()}.wav"
        output_path = os.path.join(self.output_dir, filename)
        
        command = f'echo "{text}" | {self.piper_path} --model {self.model_path} --output_file {output_path}'
        
        try:
            subprocess.run(command, shell=True, check=True)
            return output_path
        except subprocess.CalledProcessError as e:
            print(f"TTS Error: {e}")
            return None