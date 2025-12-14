#!/bin/bash
# Create directories
mkdir -p backend/models

# Download Piper TTS Binary (Linux)
echo "Downloading Piper TTS..."
wget -O piper.tar.gz https://github.com/rhasspy/piper/releases/download/2023.11.14-2/piper_linux_x86_64.tar.gz
tar -xvf piper.tar.gz -C backend/
rm piper.tar.gz

# Download a fast voice model (Ryan - Medium quality, fast)
echo "Downloading Voice Model..."
wget -O backend/models/en_US-ryan-medium.onnx https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/ryan/medium/en_US-ryan-medium.onnx
wget -O backend/models/en_US-ryan-medium.onnx.json https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/ryan/medium/en_US-ryan-medium.onnx.json

echo "Setup Complete."