/* ============================================
   MYRA AI — The Sentient Liquid Droplet
   Connected to LiveKit Backend
   ============================================ */

// ---- THREE.JS 3D SCENE SETUP ----
const canvas = document.getElementById('three-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 0, 10);

const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
window.addEventListener('mousemove', e => {
    mouse.targetX = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
});

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// ---- THE LIQUID DROPLET ----
const geometry = new THREE.IcosahedronGeometry(1.9, 32);
const baseVertices = [];
const positions = geometry.attributes.position;
for (let i = 0; i < positions.count; i++) {
    const v = new THREE.Vector3();
    v.fromBufferAttribute(positions, i);
    baseVertices.push(v);
}

const material = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transmission: 1.0,
    opacity: 1.0,
    metalness: 0.1,
    roughness: 0.15,
    ior: 1.5,
    thickness: 2.0,
    specularIntensity: 1.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
    side: THREE.DoubleSide
});

const droplet = new THREE.Mesh(geometry, material);
scene.add(droplet);

// ---- LIGHTING ----
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const coreLight = new THREE.PointLight(0x00e5ff, 2.0, 15);
coreLight.position.set(0, 0, 0);
scene.add(coreLight);

const rimLight1 = new THREE.DirectionalLight(0xffffff, 2.0);
rimLight1.position.set(5, 5, -5);
scene.add(rimLight1);

const rimLight2 = new THREE.DirectionalLight(0xa855f7, 3.0);
rimLight2.position.set(-5, -5, 5);
scene.add(rimLight2);

// ---- STATE MANAGEMENT ----
const state = {
    current: 'idle',
    noiseFreq: 1.5,
    noiseAmp: 0.1,
    rotSpeedY: 0.002,
    rotSpeedX: 0.001,
    stretchY: 1.0,
    coreLightIntensity: 2.0,
    coreLightColor: new THREE.Color(0x00e5ff)
};

const statusText = document.getElementById('status-text');
const uiLayer = document.getElementById('ui-layer');

function setState(newState) {
    state.current = newState;
    uiLayer.className = `state-${newState}`;
    document.body.className = `state-${newState}`;

    switch (newState) {
        case 'idle':
            statusText.textContent = 'SYSTEM READY';
            gsapTo(state, { noiseFreq: 1.5, noiseAmp: 0.1, rotSpeedY: 0.002, rotSpeedX: 0.001, stretchY: 1.0, coreLightIntensity: 2.0, duration: 1.5 });
            gsapColor(state.coreLightColor, 0x00e5ff, 1.5);
            break;
        case 'listening':
            statusText.textContent = 'LISTENING...';
            gsapTo(state, { noiseFreq: 2.0, noiseAmp: 0.05, rotSpeedY: 0.01, rotSpeedX: 0.0, stretchY: 1.15, coreLightIntensity: 4.0, duration: 0.8 });
            gsapColor(state.coreLightColor, 0x3b82f6, 0.8);
            break;
        case 'thinking':
            statusText.textContent = 'PROCESSING...';
            gsapTo(state, { noiseFreq: 1.0, noiseAmp: 0.4, rotSpeedY: 0.015, rotSpeedX: 0.01, stretchY: 1.0, coreLightIntensity: 3.0, duration: 1.5 });
            gsapColor(state.coreLightColor, 0xa855f7, 1.5);
            break;
        case 'speaking':
            statusText.textContent = 'RESPONDING';
            gsapTo(state, { noiseFreq: 4.0, noiseAmp: 0.2, rotSpeedY: 0.005, rotSpeedX: -0.005, stretchY: 1.0, coreLightIntensity: 5.0, duration: 0.5 });
            gsapColor(state.coreLightColor, 0x10b981, 0.5);
            break;
        case 'connecting':
            statusText.textContent = 'CONNECTING...';
            gsapTo(state, { noiseFreq: 2.5, noiseAmp: 0.2, rotSpeedY: 0.01, rotSpeedX: 0.005, stretchY: 1.0, coreLightIntensity: 3.0, duration: 1.0 });
            gsapColor(state.coreLightColor, 0xf59e0b, 1.0);
            break;
        case 'error':
            statusText.textContent = 'ERROR';
            gsapTo(state, { noiseFreq: 3.0, noiseAmp: 0.3, rotSpeedY: 0.005, rotSpeedX: 0.0, stretchY: 1.0, coreLightIntensity: 3.0, duration: 0.5 });
            gsapColor(state.coreLightColor, 0xef4444, 0.5);
            break;
    }
}

// Simple Tweening Engine
let tweens = [];
function gsapTo(target, props) {
    const duration = props.duration * 60;
    delete props.duration;
    const keys = Object.keys(props);
    tweens = tweens.filter(t => !(t.target === target && keys.includes(t.key)));
    for (let key in props) {
        tweens.push({ target, key, start: target[key], end: props[key], frame: 0, totalFrames: duration });
    }
}
function gsapColor(colorObj, hexVal, durationSec) {
    const targetColor = new THREE.Color(hexVal);
    const duration = durationSec * 60;
    tweens.push({ target: colorObj, key: 'r', start: colorObj.r, end: targetColor.r, frame: 0, totalFrames: duration });
    tweens.push({ target: colorObj, key: 'g', start: colorObj.g, end: targetColor.g, frame: 0, totalFrames: duration });
    tweens.push({ target: colorObj, key: 'b', start: colorObj.b, end: targetColor.b, frame: 0, totalFrames: duration });
}

function updateTweens() {
    for (let i = tweens.length - 1; i >= 0; i--) {
        const t = tweens[i];
        t.frame++;
        const progress = t.frame / t.totalFrames;
        const ease = progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;
        t.target[t.key] = t.start + (t.end - t.start) * ease;
        if (t.frame >= t.totalFrames) {
            t.target[t.key] = t.end;
            tweens.splice(i, 1);
        }
    }
}

// ---- 2D WAVEFORM VISUALIZER ----
const waveCanvas = document.getElementById('waveform-canvas');
const waveCtx = waveCanvas.getContext('2d');

function resizeWaveCanvas() {
    waveCanvas.width = window.innerWidth;
    waveCanvas.height = 150;
}
window.addEventListener('resize', resizeWaveCanvas);
resizeWaveCanvas();

let waveTime = 0;

function drawWaveform() {
    if (state.current !== 'listening' && state.current !== 'speaking') return;
    waveCtx.clearRect(0, 0, waveCanvas.width, waveCanvas.height);
    const width = waveCanvas.width;
    const height = waveCanvas.height;
    const centerY = height / 2;
    const numBars = 48;
    const barWidth = 3;
    const gap = 5;
    const totalWidth = numBars * (barWidth + gap);
    const startX = (width - totalWidth) / 2;
    let baseAmplitude = state.current === 'speaking' ? 50 : 15;
    let color = state.current === 'speaking' ? 'rgba(0, 229, 255, 0.9)' : 'rgba(100, 150, 255, 0.5)';
    waveCtx.shadowBlur = 12;
    waveCtx.shadowColor = color;
    waveCtx.fillStyle = color;
    for (let i = 0; i < numBars; i++) {
        const normalized = (i / numBars) * 2 - 1;
        const envelope = Math.exp(-(normalized * normalized) * 4);
        const noise = Math.sin(i * 0.4 + waveTime * 3) * Math.cos(i * 0.2 - waveTime * 1.5);
        let jitter = 0;
        if (state.current === 'speaking') jitter = Math.random() * 15 * envelope;
        let h = 4 + (Math.abs(noise) * baseAmplitude + jitter) * envelope;
        const x = startX + i * (barWidth + gap);
        const y = centerY - h / 2;
        waveCtx.beginPath();
        if (waveCtx.roundRect) waveCtx.roundRect(x, y, barWidth, h, 2);
        else waveCtx.rect(x, y, barWidth, h);
        waveCtx.fill();
    }
    waveTime += 0.04;
}

// ---- ANIMATION LOOP ----
const clock = new THREE.Clock();
function animate() {
    requestAnimationFrame(animate);
    const time = clock.getElapsedTime();
    updateTweens();
    drawWaveform();
    mouse.x += (mouse.targetX - mouse.x) * 0.05;
    mouse.y += (mouse.targetY - mouse.y) * 0.05;
    droplet.position.x = mouse.x * 0.5;
    droplet.position.y = mouse.y * 0.5;
    droplet.rotation.y += state.rotSpeedY;
    droplet.rotation.x += state.rotSpeedX;
    coreLight.intensity = state.coreLightIntensity;
    coreLight.color.copy(state.coreLightColor);
    const posAttribute = geometry.attributes.position;
    for (let i = 0; i < posAttribute.count; i++) {
        const v = baseVertices[i];
        const noiseX = Math.sin(v.x * state.noiseFreq + time) * state.noiseAmp;
        const noiseY = Math.cos(v.y * state.noiseFreq + time * 1.2) * state.noiseAmp;
        const noiseZ = Math.sin(v.z * state.noiseFreq + time * 0.8) * state.noiseAmp;
        let audioBounce = 0;
        if (state.current === 'speaking') audioBounce = Math.sin(v.y * 5.0 - time * 15.0) * 0.1;
        let finalX = v.x + v.x * (noiseX + noiseY + audioBounce);
        let finalY = (v.y + v.y * (noiseY + noiseZ + audioBounce)) * state.stretchY;
        let finalZ = v.z + v.z * (noiseZ + noiseX + audioBounce);
        posAttribute.setXYZ(i, finalX, finalY, finalZ);
    }
    geometry.computeVertexNormals();
    posAttribute.needsUpdate = true;
    renderer.render(scene, camera);
}
animate();

// ============================================
// LIVEKIT CONNECTION — Connects to Myra Backend
// ============================================

let livekitRoom = null;
let isConnected = false;
let localAudioTrack = null;

// ---- CONFIG ----
// These are fetched from your backend token server
// Fill in your LiveKit URL here:
const LIVEKIT_URL = 'wss://YOUR_LIVEKIT_URL.//jarvis-9ra5uczc.livekit.cloud'; // ← Change this!

// Token server URL — we'll create this small server
const TOKEN_SERVER_URL = 'http://localhost:3001/token';

async function getToken() {
    try {
        const res = await fetch(TOKEN_SERVER_URL);
        const data = await res.json();
        return data.token;
    } catch (e) {
        console.error('Token fetch failed:', e);
        return null;
    }
}

async function connectToMyra() {
    setState('connecting');

    const token = await getToken();
    if (!token) {
        setState('error');
        statusText.textContent = 'TOKEN ERROR';
        return;
    }

    try {
        const { Room, RoomEvent, Track, createLocalAudioTrack } = LivekitClient;

        livekitRoom = new Room({
            adaptiveStream: true,
            dynacast: true,
        });

        // ---- ROOM EVENTS ----
        livekitRoom.on(RoomEvent.Connected, () => {
            console.log('✅ Connected to Myra!');
            isConnected = true;
            setState('idle');
        });

        livekitRoom.on(RoomEvent.Disconnected, () => {
            console.log('❌ Disconnected from Myra');
            isConnected = false;
            setState('idle');
            statusText.textContent = 'DISCONNECTED';
        });

        // Detect when Myra starts speaking
        livekitRoom.on(RoomEvent.TrackSubscribed, (track, publication, participant) => {
            if (track.kind === Track.Kind.Audio) {
                const audioEl = track.attach();
                audioEl.autoplay = true;
                document.body.appendChild(audioEl);
                setState('speaking');
                track.on('ended', () => setState('idle'));
            }
        });

        // Detect agent state changes
        livekitRoom.on(RoomEvent.DataReceived, (data) => {
            try {
                const msg = JSON.parse(new TextDecoder().decode(data));
                if (msg.type === 'agent_state') {
                    setState(msg.state);
                }
            } catch (e) {}
        });

        // ---- CONNECT ----
        await livekitRoom.connect(LIVEKIT_URL, token);

        // ---- PUBLISH MICROPHONE ----
        localAudioTrack = await createLocalAudioTrack({
            echoCancellation: true,
            noiseSuppression: true,
        });
        await livekitRoom.localParticipant.publishTrack(localAudioTrack);
        console.log('🎤 Microphone published');

    } catch (err) {
        console.error('Connection error:', err);
        setState('error');
        statusText.textContent = 'CONNECT FAILED';
    }
}

async function disconnectFromMyra() {
    if (livekitRoom) {
        await livekitRoom.disconnect();
        livekitRoom = null;
        isConnected = false;
    }
    if (localAudioTrack) {
        localAudioTrack.stop();
        localAudioTrack = null;
    }
}

// ---- VOICE BUTTON ----
const voiceBtn = document.getElementById('voice-btn');
const voiceIndicator = document.getElementById('voice-indicator');
const voiceTime = document.getElementById('voice-time');
let voiceTimerInterval;
let voiceSeconds = 0;

function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
}

let isListening = false;

voiceBtn.addEventListener('click', async () => {
    if (!isConnected) {
        // First click → connect to Myra
        await connectToMyra();
        isListening = true;
        voiceBtn.classList.add('active');
        setState('listening');
        voiceIndicator.style.display = 'flex';
        voiceSeconds = 0;
        voiceTime.textContent = '0:00';
        clearInterval(voiceTimerInterval);
        voiceTimerInterval = setInterval(() => {
            voiceSeconds++;
            voiceTime.textContent = formatTime(voiceSeconds);
        }, 1000);
    } else {
        isListening = !isListening;
        if (isListening) {
            voiceBtn.classList.add('active');
            setState('listening');
            voiceIndicator.style.display = 'flex';
            voiceSeconds = 0;
            voiceTime.textContent = '0:00';
            clearInterval(voiceTimerInterval);
            voiceTimerInterval = setInterval(() => {
                voiceSeconds++;
                voiceTime.textContent = formatTime(voiceSeconds);
            }, 1000);
            // Unmute mic
            if (localAudioTrack) localAudioTrack.unmute();
        } else {
            voiceBtn.classList.remove('active');
            voiceIndicator.style.display = 'none';
            clearInterval(voiceTimerInterval);
            setState('thinking');
            // Mute mic while Myra responds
            if (localAudioTrack) localAudioTrack.mute();
            setTimeout(() => {
                if (state.current === 'thinking') setState('idle');
            }, 5000);
        }
    }
});

// Initial state
setTimeout(() => setState('idle'), 500);

console.log('✅ Myra UI Initialized. Click mic to connect.');/* ============================================
   MYRA AI — The Sentient Liquid Droplet
   Connected to LiveKit Backend
   ============================================ */

// ---- THREE.JS 3D SCENE SETUP ----
const canvas = document.getElementById('three-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 0, 10);

const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
window.addEventListener('mousemove', e => {
    mouse.targetX = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
});

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// ---- THE LIQUID DROPLET ----
const geometry = new THREE.IcosahedronGeometry(1.9, 32);
const baseVertices = [];
const positions = geometry.attributes.position;
for (let i = 0; i < positions.count; i++) {
    const v = new THREE.Vector3();
    v.fromBufferAttribute(positions, i);
    baseVertices.push(v);
}

const material = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transmission: 1.0,
    opacity: 1.0,
    metalness: 0.1,
    roughness: 0.15,
    ior: 1.5,
    thickness: 2.0,
    specularIntensity: 1.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
    side: THREE.DoubleSide
});

const droplet = new THREE.Mesh(geometry, material);
scene.add(droplet);

// ---- LIGHTING ----
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const coreLight = new THREE.PointLight(0x00e5ff, 2.0, 15);
coreLight.position.set(0, 0, 0);
scene.add(coreLight);

const rimLight1 = new THREE.DirectionalLight(0xffffff, 2.0);
rimLight1.position.set(5, 5, -5);
scene.add(rimLight1);

const rimLight2 = new THREE.DirectionalLight(0xa855f7, 3.0);
rimLight2.position.set(-5, -5, 5);
scene.add(rimLight2);

// ---- STATE MANAGEMENT ----
const state = {
    current: 'idle',
    noiseFreq: 1.5,
    noiseAmp: 0.1,
    rotSpeedY: 0.002,
    rotSpeedX: 0.001,
    stretchY: 1.0,
    coreLightIntensity: 2.0,
    coreLightColor: new THREE.Color(0x00e5ff)
};

const statusText = document.getElementById('status-text');
const uiLayer = document.getElementById('ui-layer');

function setState(newState) {
    state.current = newState;
    uiLayer.className = `state-${newState}`;
    document.body.className = `state-${newState}`;

    switch (newState) {
        case 'idle':
            statusText.textContent = 'SYSTEM READY';
            gsapTo(state, { noiseFreq: 1.5, noiseAmp: 0.1, rotSpeedY: 0.002, rotSpeedX: 0.001, stretchY: 1.0, coreLightIntensity: 2.0, duration: 1.5 });
            gsapColor(state.coreLightColor, 0x00e5ff, 1.5);
            break;
        case 'listening':
            statusText.textContent = 'LISTENING...';
            gsapTo(state, { noiseFreq: 2.0, noiseAmp: 0.05, rotSpeedY: 0.01, rotSpeedX: 0.0, stretchY: 1.15, coreLightIntensity: 4.0, duration: 0.8 });
            gsapColor(state.coreLightColor, 0x3b82f6, 0.8);
            break;
        case 'thinking':
            statusText.textContent = 'PROCESSING...';
            gsapTo(state, { noiseFreq: 1.0, noiseAmp: 0.4, rotSpeedY: 0.015, rotSpeedX: 0.01, stretchY: 1.0, coreLightIntensity: 3.0, duration: 1.5 });
            gsapColor(state.coreLightColor, 0xa855f7, 1.5);
            break;
        case 'speaking':
            statusText.textContent = 'RESPONDING';
            gsapTo(state, { noiseFreq: 4.0, noiseAmp: 0.2, rotSpeedY: 0.005, rotSpeedX: -0.005, stretchY: 1.0, coreLightIntensity: 5.0, duration: 0.5 });
            gsapColor(state.coreLightColor, 0x10b981, 0.5);
            break;
        case 'connecting':
            statusText.textContent = 'CONNECTING...';
            gsapTo(state, { noiseFreq: 2.5, noiseAmp: 0.2, rotSpeedY: 0.01, rotSpeedX: 0.005, stretchY: 1.0, coreLightIntensity: 3.0, duration: 1.0 });
            gsapColor(state.coreLightColor, 0xf59e0b, 1.0);
            break;
        case 'error':
            statusText.textContent = 'ERROR';
            gsapTo(state, { noiseFreq: 3.0, noiseAmp: 0.3, rotSpeedY: 0.005, rotSpeedX: 0.0, stretchY: 1.0, coreLightIntensity: 3.0, duration: 0.5 });
            gsapColor(state.coreLightColor, 0xef4444, 0.5);
            break;
    }
}

// Simple Tweening Engine
let tweens = [];
function gsapTo(target, props) {
    const duration = props.duration * 60;
    delete props.duration;
    const keys = Object.keys(props);
    tweens = tweens.filter(t => !(t.target === target && keys.includes(t.key)));
    for (let key in props) {
        tweens.push({ target, key, start: target[key], end: props[key], frame: 0, totalFrames: duration });
    }
}
function gsapColor(colorObj, hexVal, durationSec) {
    const targetColor = new THREE.Color(hexVal);
    const duration = durationSec * 60;
    tweens.push({ target: colorObj, key: 'r', start: colorObj.r, end: targetColor.r, frame: 0, totalFrames: duration });
    tweens.push({ target: colorObj, key: 'g', start: colorObj.g, end: targetColor.g, frame: 0, totalFrames: duration });
    tweens.push({ target: colorObj, key: 'b', start: colorObj.b, end: targetColor.b, frame: 0, totalFrames: duration });
}

function updateTweens() {
    for (let i = tweens.length - 1; i >= 0; i--) {
        const t = tweens[i];
        t.frame++;
        const progress = t.frame / t.totalFrames;
        const ease = progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;
        t.target[t.key] = t.start + (t.end - t.start) * ease;
        if (t.frame >= t.totalFrames) {
            t.target[t.key] = t.end;
            tweens.splice(i, 1);
        }
    }
}

// ---- 2D WAVEFORM VISUALIZER ----
const waveCanvas = document.getElementById('waveform-canvas');
const waveCtx = waveCanvas.getContext('2d');

function resizeWaveCanvas() {
    waveCanvas.width = window.innerWidth;
    waveCanvas.height = 150;
}
window.addEventListener('resize', resizeWaveCanvas);
resizeWaveCanvas();

let waveTime = 0;

function drawWaveform() {
    if (state.current !== 'listening' && state.current !== 'speaking') return;
    waveCtx.clearRect(0, 0, waveCanvas.width, waveCanvas.height);
    const width = waveCanvas.width;
    const height = waveCanvas.height;
    const centerY = height / 2;
    const numBars = 48;
    const barWidth = 3;
    const gap = 5;
    const totalWidth = numBars * (barWidth + gap);
    const startX = (width - totalWidth) / 2;
    let baseAmplitude = state.current === 'speaking' ? 50 : 15;
    let color = state.current === 'speaking' ? 'rgba(0, 229, 255, 0.9)' : 'rgba(100, 150, 255, 0.5)';
    waveCtx.shadowBlur = 12;
    waveCtx.shadowColor = color;
    waveCtx.fillStyle = color;
    for (let i = 0; i < numBars; i++) {
        const normalized = (i / numBars) * 2 - 1;
        const envelope = Math.exp(-(normalized * normalized) * 4);
        const noise = Math.sin(i * 0.4 + waveTime * 3) * Math.cos(i * 0.2 - waveTime * 1.5);
        let jitter = 0;
        if (state.current === 'speaking') jitter = Math.random() * 15 * envelope;
        let h = 4 + (Math.abs(noise) * baseAmplitude + jitter) * envelope;
        const x = startX + i * (barWidth + gap);
        const y = centerY - h / 2;
        waveCtx.beginPath();
        if (waveCtx.roundRect) waveCtx.roundRect(x, y, barWidth, h, 2);
        else waveCtx.rect(x, y, barWidth, h);
        waveCtx.fill();
    }
    waveTime += 0.04;
}

// ---- ANIMATION LOOP ----
const clock = new THREE.Clock();
function animate() {
    requestAnimationFrame(animate);
    const time = clock.getElapsedTime();
    updateTweens();
    drawWaveform();
    mouse.x += (mouse.targetX - mouse.x) * 0.05;
    mouse.y += (mouse.targetY - mouse.y) * 0.05;
    droplet.position.x = mouse.x * 0.5;
    droplet.position.y = mouse.y * 0.5;
    droplet.rotation.y += state.rotSpeedY;
    droplet.rotation.x += state.rotSpeedX;
    coreLight.intensity = state.coreLightIntensity;
    coreLight.color.copy(state.coreLightColor);
    const posAttribute = geometry.attributes.position;
    for (let i = 0; i < posAttribute.count; i++) {
        const v = baseVertices[i];
        const noiseX = Math.sin(v.x * state.noiseFreq + time) * state.noiseAmp;
        const noiseY = Math.cos(v.y * state.noiseFreq + time * 1.2) * state.noiseAmp;
        const noiseZ = Math.sin(v.z * state.noiseFreq + time * 0.8) * state.noiseAmp;
        let audioBounce = 0;
        if (state.current === 'speaking') audioBounce = Math.sin(v.y * 5.0 - time * 15.0) * 0.1;
        let finalX = v.x + v.x * (noiseX + noiseY + audioBounce);
        let finalY = (v.y + v.y * (noiseY + noiseZ + audioBounce)) * state.stretchY;
        let finalZ = v.z + v.z * (noiseZ + noiseX + audioBounce);
        posAttribute.setXYZ(i, finalX, finalY, finalZ);
    }
    geometry.computeVertexNormals();
    posAttribute.needsUpdate = true;
    renderer.render(scene, camera);
}
animate();

// ============================================
// LIVEKIT CONNECTION — Connects to Myra Backend
// ============================================

let livekitRoom = null;
let isConnected = false;
let localAudioTrack = null;

// ---- CONFIG ----
// These are fetched from your backend token server
// Fill in your LiveKit URL here:
const LIVEKIT_URL = 'wss://YOUR_LIVEKIT_URL.livekit.cloud'; // ← Change this!

// Token server URL — we'll create this small server
const TOKEN_SERVER_URL = 'http://localhost:3001/token';

async function getToken() {
    try {
        const res = await fetch(TOKEN_SERVER_URL);
        const data = await res.json();
        return data.token;
    } catch (e) {
        console.error('Token fetch failed:', e);
        return null;
    }
}

async function connectToMyra() {
    setState('connecting');

    const token = await getToken();
    if (!token) {
        setState('error');
        statusText.textContent = 'TOKEN ERROR';
        return;
    }

    try {
        const { Room, RoomEvent, Track, createLocalAudioTrack } = LivekitClient;

        livekitRoom = new Room({
            adaptiveStream: true,
            dynacast: true,
        });

        // ---- ROOM EVENTS ----
        livekitRoom.on(RoomEvent.Connected, () => {
            console.log('✅ Connected to Myra!');
            isConnected = true;
            setState('idle');
        });

        livekitRoom.on(RoomEvent.Disconnected, () => {
            console.log('❌ Disconnected from Myra');
            isConnected = false;
            setState('idle');
            statusText.textContent = 'DISCONNECTED';
        });

        // Detect when Myra starts speaking
        livekitRoom.on(RoomEvent.TrackSubscribed, (track, publication, participant) => {
            if (track.kind === Track.Kind.Audio) {
                const audioEl = track.attach();
                audioEl.autoplay = true;
                document.body.appendChild(audioEl);
                setState('speaking');
                track.on('ended', () => setState('idle'));
            }
        });

        // Detect agent state changes
        livekitRoom.on(RoomEvent.DataReceived, (data) => {
            try {
                const msg = JSON.parse(new TextDecoder().decode(data));
                if (msg.type === 'agent_state') {
                    setState(msg.state);
                }
            } catch (e) {}
        });

        // ---- CONNECT ----
        await livekitRoom.connect(LIVEKIT_URL, token);

        // ---- PUBLISH MICROPHONE ----
        localAudioTrack = await createLocalAudioTrack({
            echoCancellation: true,
            noiseSuppression: true,
        });
        await livekitRoom.localParticipant.publishTrack(localAudioTrack);
        console.log('🎤 Microphone published');

    } catch (err) {
        console.error('Connection error:', err);
        setState('error');
        statusText.textContent = 'CONNECT FAILED';
    }
}

async function disconnectFromMyra() {
    if (livekitRoom) {
        await livekitRoom.disconnect();
        livekitRoom = null;
        isConnected = false;
    }
    if (localAudioTrack) {
        localAudioTrack.stop();
        localAudioTrack = null;
    }
}

// ---- VOICE BUTTON ----
const voiceBtn = document.getElementById('voice-btn');
const voiceIndicator = document.getElementById('voice-indicator');
const voiceTime = document.getElementById('voice-time');
let voiceTimerInterval;
let voiceSeconds = 0;

function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
}

let isListening = false;

voiceBtn.addEventListener('click', async () => {
    if (!isConnected) {
        // First click → connect to Myra
        await connectToMyra();
        isListening = true;
        voiceBtn.classList.add('active');
        setState('listening');
        voiceIndicator.style.display = 'flex';
        voiceSeconds = 0;
        voiceTime.textContent = '0:00';
        clearInterval(voiceTimerInterval);
        voiceTimerInterval = setInterval(() => {
            voiceSeconds++;
            voiceTime.textContent = formatTime(voiceSeconds);
        }, 1000);
    } else {
        isListening = !isListening;
        if (isListening) {
            voiceBtn.classList.add('active');
            setState('listening');
            voiceIndicator.style.display = 'flex';
            voiceSeconds = 0;
            voiceTime.textContent = '0:00';
            clearInterval(voiceTimerInterval);
            voiceTimerInterval = setInterval(() => {
                voiceSeconds++;
                voiceTime.textContent = formatTime(voiceSeconds);
            }, 1000);
            // Unmute mic
            if (localAudioTrack) localAudioTrack.unmute();
        } else {
            voiceBtn.classList.remove('active');
            voiceIndicator.style.display = 'none';
            clearInterval(voiceTimerInterval);
            setState('thinking');
            // Mute mic while Myra responds
            if (localAudioTrack) localAudioTrack.mute();
            setTimeout(() => {
                if (state.current === 'thinking') setState('idle');
            }, 5000);
        }
    }
});

// Initial state
setTimeout(() => setState('idle'), 500);

console.log('✅ Myra UI Initialized. Click mic to connect.');