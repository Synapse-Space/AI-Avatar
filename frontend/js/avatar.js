const videoContainer = document.getElementById('mediaElement'); // Using the video container as a wrapper
const status = document.getElementById('status');
let activeIframe = null;

export async function startSession() {
    status.innerText = "Initializing Tavus...";

    try {
        // 1. Get Conversation URL from our Python Backend
        const response = await fetch("http://localhost:8000/start-session", { method: "POST" });
        const data = await response.json();

        if (data.error) {
            throw new Error(data.details || "Backend Error");
        }

        const conversationUrl = data.conversation_url;
        
        if (!conversationUrl) {
            throw new Error("No conversation URL returned");
        }

        status.innerText = "Connecting to Avatar...";

        // 2. Embed Tavus via Iframe
        // We replace the video element with an iframe because Tavus handles the UI/WebRTC internally
        if (videoContainer) {
            videoContainer.style.display = 'none'; // Hide the raw video tag
        }

        // Create Iframe
        const iframe = document.createElement('iframe');
        iframe.src = conversationUrl;
        iframe.allow = "microphone; camera; autoplay"; // Permissions required for the avatar to hear/see you
        iframe.style.width = "100%";
        iframe.style.height = "100%";
        iframe.style.border = "none";
        iframe.style.position = "absolute";
        iframe.style.top = "0";
        iframe.style.left = "0";
        iframe.id = "tavus-frame";

        document.body.appendChild(iframe);
        activeIframe = iframe;

        status.innerText = "Avatar Ready";
        console.log("Tavus Session Started:", conversationUrl);

        return true;

    } catch (error) {
        console.error("Avatar Connection Failed:", error);
        status.innerText = "Connection Failed: " + error.message;
        return false;
    }
}

// Note: Tavus avatars are autonomous. They listen and speak on their own.
// This function is kept for compatibility but logs a warning.
export async function speak(text) {
    console.warn("Tavus avatars usually speak autonomously. Sending text via local API is not supported in this iframe mode.");
    status.innerText = "Avatar is listening (Autonomous)";
}

export async function closeSession() {
    if (activeIframe) {
        activeIframe.remove();
        activeIframe = null;
    }
    if (videoContainer) {
        videoContainer.style.display = 'block';
    }
}