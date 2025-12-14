import { updateMouth } from './avatar.js';

const btn = document.getElementById('talk-btn');
const status = document.getElementById('status');
let mediaRecorder;
let audioChunks = [];

// Setup Audio Context for Analysis (Lip Sync)
let audioCtx;
let analyser;
let source;

btn.addEventListener('mousedown', startRecording);
btn.addEventListener('mouseup', stopRecording);

async function startRecording() {
    status.innerText = "Listening...";
    btn.classList.add('recording');
    audioChunks = [];
    
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorder = new MediaRecorder(stream);
    
    mediaRecorder.ondataavailable = event => {
        audioChunks.push(event.data);
    };

    mediaRecorder.start();
}

async function stopRecording() {
    status.innerText = "Thinking...";
    btn.classList.remove('recording');
    mediaRecorder.stop();

    mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
        const formData = new FormData();
        formData.append("file", audioBlob, "voice.wav");

        try {
            const response = await fetch("http://localhost:8000/chat", {
                method: "POST",
                body: formData
            });

            if (!response.ok) throw new Error("Server Error");

            // Play the response
            const audioBlob = await response.blob();
            playResponse(audioBlob);
            
            const aiText = response.headers.get("X-AI-Response");
            status.innerText = aiText || "Playing...";

        } catch (err) {
            console.error(err);
            status.innerText = "Error connecting to AI";
        }
    };
}

function playResponse(blob) {
    if(!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    
    // Create analyser for lip sync
    const streamSource = audioCtx.createMediaElementSource(audio);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    streamSource.connect(analyser);
    analyser.connect(audioCtx.destination);

    // Ensure context is running (browser policy)
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }

    audio.play();
    analyzeAudio();
}

function analyzeAudio() {
    if (!analyser) return;
    
    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    
    function loop() {
        requestAnimationFrame(loop);
        analyser.getByteFrequencyData(dataArray);
        
        // Calculate average volume
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
            sum += dataArray[i];
        }
        const average = sum / dataArray.length;
        
        // Normalize 0-1
        const volume = average / 255;
        
        // Update 3D Avatar Mouth
        updateMouth(volume);
    }
    loop();
}
