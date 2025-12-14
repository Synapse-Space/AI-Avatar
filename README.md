# 🤖 AI Avatar - Real-time Interactive 3D Assistant

![Project Status](https://img.shields.io/badge/Status-Active-success)
![Python](https://img.shields.io/badge/Python-3.10%2B-blue)
![Three.js](https://img.shields.io/badge/Frontend-Three.js-orange)
![Ollama](https://img.shields.io/badge/AI-Ollama-black)

A fully local, real-time interactive 3D AI avatar that you can talk to! This project combines state-of-the-art local AI models for speech recognition, intelligence, and voice synthesis with a web-based 3D interface.

## ✨ Features

- **🎤 Real-time Voice Interaction**: Just click "Talk" and speak naturally to the avatar.
- **🧠 100% Local Intelligence**: Powered by **Ollama** (Qwen 2.5) for smart, private conversations.
- **🗣️ Fast Local TTS**: Uses **Piper TTS** for near-instant voice generation without cloud APIs.
- **👂 Accurate STT**: Uses **Faster Whisper** for fast and accurate speech-to-text on CPU.
- **👤 Animated 3D Avatar**:
  - **Lip Sync**: Mouth moves in sync with the speech.
  - **Expressions**: Natural blinking and idle head movements.
  - **Customizable**: Built on **Ready Player Me** avatars.

## 🛠️ Tech Stack

### Backend
- **Framework**: FastAPI (Python)
- **LLM**: [Ollama](https://ollama.com/) (running `qwen2.5:1.5b`)
- **STT**: [Faster Whisper](https://github.com/SYSTRAN/faster-whisper) (`base.en`)
- **TTS**: [Piper](https://github.com/rhasspy/piper)

### Frontend
- **3D Engine**: [Three.js](https://threejs.org/)
- **Avatar**: [Ready Player Me](https://readyplayer.me/) (GLB format)
- **Audio**: Web Audio API for visualization and lip-sync

## 🚀 Getting Started

### Prerequisites
1.  **Python 3.10+** installed.
2.  **[Ollama](https://ollama.com/)** installed and running.

### Installation

1.  **Clone the repository**
    ```bash
    git clone <your-repo-url>
    cd AI-Avatar
    ```

2.  **Set up Python Environment**
    ```bash
    cd backend
    python3 -m venv venv
    source venv/bin/activate
    pip install -r requirements.txt
    ```

3.  **Download Models**
    Run the setup script to download the Piper TTS binary and voice models:
    ```bash
    # From the project root
    chmod +x download_models.sh
    ./download_models.sh
    ```

4.  **Pull the LLM**
    Make sure Ollama is running, then pull the model used in the code:
    ```bash
    ollama pull qwen2.5:1.5b
    ```

## 🏃‍♂️ Usage

1.  **Start the Backend Server**
    ```bash
    cd backend
    source venv/bin/activate
    python server.py
    ```
    The server will start on `http://0.0.0.0:8000`.

2.  **Open the Frontend**
    Simply open `frontend/index.html` in your browser.
    *   *Note: For best results (and to avoid CORS issues if they arise), use a simple HTTP server:*
        ```bash
        cd frontend
        python3 -m http.server 5500
        ```
        Then open `http://localhost:5500`.

3.  **Talk to your Avatar!**
    - Click the **"Talk"** button.
    - Speak into your microphone.
    - Release the button to send your message.
    - Watch the avatar think and reply!

## 🔮 Future Improvements
- [ ] Add more facial expressions (emotions based on text sentiment).
- [ ] Support for interrupting the avatar.
- [ ] Switch to WebSocket for lower latency streaming.
- [ ] Allow changing voices/avatars from the UI.

## 🤝 Contributing
Contributions are welcome! Feel free to open issues or submit PRs.

---