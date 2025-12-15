import { startSession, closeSession } from './avatar.js';

const startBtn = document.getElementById('start-btn');
const talkBtn = document.getElementById('talk-btn'); // Local STT button
const status = document.getElementById('status');
const uiLayer = document.getElementById('ui-layer');

// --- Session Management ---
startBtn.addEventListener('click', async () => {
    startBtn.disabled = true;
    startBtn.innerText = "Connecting...";
    
    const connected = await startSession();
    
    if (connected) {
        // UI Updates for Active Session
        startBtn.style.display = 'none';
        status.innerText = ""; // Clear status to let Tavus UI show
        
        // Hide local talk button because Tavus listens automatically
        if (talkBtn) talkBtn.style.display = 'none';
        
        // Move UI layer to bottom or hide to not obstruct Avatar
        uiLayer.style.bottom = "10px"; 
    } else {
        startBtn.disabled = false;
        startBtn.innerText = "Retry Session";
    }
});

// Cleanup on window close
window.onbeforeunload = async () => {
    await closeSession();
};