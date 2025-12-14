import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

let scene, camera, renderer, model;
let mouthMesh, leftEyeMesh, rightEyeMesh;
let mixer; // For animations if we had them, but we'll do procedural
let clock = new THREE.Clock();

// State for procedural animations
let blinkState = { isBlinking: false, lastBlink: 0, duration: 0.15 };
let idleState = { time: 0, speed: 0.5, amplitude: 0.05 };

export function initAvatar() {
    const container = document.getElementById('canvas-container');
    const loadingMsg = document.getElementById('loading');

    // 1. Setup Scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1a1a); // Dark Grey
    
    // 2. Setup Camera
    camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 1.6, 1.5); 

    // 3. Setup Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(0, 5, 5);
    scene.add(dirLight);

    // 4. Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    // 5. Load Avatar
    const loader = new GLTFLoader();
    console.log("Starting avatar load...");
    
    const avatarUrl = 'https://models.readyplayer.me/693edc09e37c2412efb51c89.glb';

    loader.load(
        avatarUrl, 
        function (gltf) {
            console.log("Avatar Loaded Successfully!");
            model = gltf.scene;
            
            model.position.y = 0;
            scene.add(model);
            
            // Find morph targets
            model.traverse((o) => {
                if (o.isMesh && o.morphTargetDictionary) {
                    console.log(`Mesh found: ${o.name}`);
                    
                    // Mouth
                    if (o.morphTargetDictionary['mouthOpen'] !== undefined) {
                        mouthMesh = o;
                        mouthMesh.userData.morphName = 'mouthOpen';
                        console.log("Mouth control found: mouthOpen");
                    } else if (o.morphTargetDictionary['jawOpen'] !== undefined) {
                        mouthMesh = o;
                        mouthMesh.userData.morphName = 'jawOpen';
                        console.log("Mouth control found: jawOpen");
                    }

                    // Eyes (Blinking)
                    if (o.morphTargetDictionary['eyesClosed'] !== undefined) {
                        leftEyeMesh = o; // Usually one mesh controls both eyes or face
                        rightEyeMesh = o;
                        console.log("Blink control found: eyesClosed");
                    }
                }
            });

            if(loadingMsg) loadingMsg.style.display = 'none';
        },
        undefined, 
        function (error) {
            console.error("An error occurred loading the avatar:", error);
            if(loadingMsg) {
                loadingMsg.innerText = "Error: Avatar 404. Please check the URL in avatar.js";
                loadingMsg.style.color = "red";
            }
        }
    );

    window.addEventListener('resize', onWindowResize, false);
    animate();
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    requestAnimationFrame(animate);
    
    const delta = clock.getDelta();
    
    if (model) {
        updateBlink(delta);
        updateIdle(delta);
    }

    renderer.render(scene, camera);
}

function updateBlink(delta) {
    if (!leftEyeMesh) return;

    blinkState.lastBlink += delta;

    // Random blink interval between 2 and 6 seconds
    if (!blinkState.isBlinking && blinkState.lastBlink > 2 + Math.random() * 4) {
        blinkState.isBlinking = true;
        blinkState.lastBlink = 0;
    }

    if (blinkState.isBlinking) {
        const blinkPhase = blinkState.lastBlink / blinkState.duration; // 0 to 1
        let value = 0;

        if (blinkPhase < 0.5) {
            // Closing
            value = blinkPhase * 2; 
        } else {
            // Opening
            value = 1 - (blinkPhase - 0.5) * 2;
        }

        if (blinkPhase >= 1) {
            blinkState.isBlinking = false;
            value = 0;
        }

        const index = leftEyeMesh.morphTargetDictionary['eyesClosed'];
        leftEyeMesh.morphTargetInfluences[index] = value;
    }
}

function updateIdle(delta) {
    if (!model) return;
    
    idleState.time += delta * idleState.speed;
    
    // Subtle head movement (rotation)
    // We rotate the whole model slightly for simplicity, or find the Head bone if possible
    // Rotating whole model slightly is safer if bone structure varies
    model.rotation.y = Math.sin(idleState.time) * idleState.amplitude;
    model.rotation.x = Math.cos(idleState.time * 0.5) * (idleState.amplitude * 0.5);
}

export function updateMouth(volume) {
    if (mouthMesh && mouthMesh.morphTargetDictionary) {
        const morphName = mouthMesh.userData.morphName;
        const index = mouthMesh.morphTargetDictionary[morphName];
        
        // Smoothly interpolate mouth opening
        // volume is 0-1, we multiply to exaggerate movement slightly
        const targetValue = Math.min(1.0, volume * 4);
        
        // Apply to morph target
        mouthMesh.morphTargetInfluences[index] = targetValue;
    }
}

initAvatar();