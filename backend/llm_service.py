import requests
import json

class LLMService:
    def __init__(self, model_name="qwen2.5:1.5b"):
        self.model_name = model_name
        self.api_url = "http://localhost:11434/api/generate"

    def generate_response(self, prompt):
        payload = {
            "model": self.model_name,
            "prompt": prompt,
            "stream": False # False for simpler audio handling, True for advanced low-latency
        }
        
        try:
            response = requests.post(self.api_url, json=payload)
            response.raise_for_status()
            return response.json()['response']
        except Exception as e:
            print(f"LLM Error: {e}")
            return "I'm having trouble thinking right now."