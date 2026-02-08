// ========================================
// AKASH KUMAR PORTFOLIO - GALAXY + TOKYO
// High-Impact Smooth Scroll & Intensive Particles
// ========================================

import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

// Matrix Effect Config
const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$%^&*()';
const matrixElements = [];

let scene, camera, renderer;
let mixer, particles, model;
let mouseX = 0, mouseY = 0;
let targetX = 0, targetY = 0;
const clock = new THREE.Clock();

const CONFIG = {
    modelUrl: './assets/LittlestTokyo.glb', // NOW LOCAL
    modelScale: 0.015,
    particleCount: 35000, // REDUCED FROM 60,000 FOR PERFORMANCE
    spread: 120,
    colors: [
        0xa855f7, // Purple
        0xec4899, // Pink
        0x22d3ee, // Cyan
        0x3b82f6, // Blue
        0xffffff  // WhiteStar
    ]
};

function addTerminalLine(text, type = '') {
    const output = document.getElementById('terminal-output');
    if (!output) return;
    const line = document.createElement('div');
    line.className = `terminal-line ${type}`;
    line.textContent = `> ${text}`;
    output.appendChild(line);
}

function init() {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;

    // Start Boot Sequence
    const bootSequence = [
        { t: 'SYSTEM_BOOT_INITIATED...', type: 'info' },
        { t: 'CHECKING_KERNEL_INTEGRITY... [OK]', type: 'success' },
        { t: 'ALLOCATING_VRAM_FOR_GALAXY_ENGINE...', type: '' },
        { t: 'CONNECTING_TO_TOKYO_DAEMON...', type: 'info' }
    ];

    bootSequence.forEach((line, i) => {
        setTimeout(() => addTerminalLine(line.t, line.type), i * 150);
    });

    // Renderer
    renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: false, // PERFORMANCE BOOST
        alpha: true,
        powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5)); // RESOLUTION CAP
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;

    // Scene
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene = new THREE.Scene();
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.background = new THREE.Color(0x050508);
    // REMOVED FOG TO SHOW MODEL CLEARLY 


    // Camera
    camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(2, 4, 16); // BROUGHT CAMERA MUCH CLOSER

    // Lights
    const purpleLight = new THREE.PointLight(0xa855f7, 4, 40);
    purpleLight.position.set(-15, 10, 10);
    scene.add(purpleLight);

    const cyanLight = new THREE.PointLight(0x22d3ee, 4, 40);
    cyanLight.position.set(15, 10, -10);
    scene.add(cyanLight);

    loadModel();
    createParticles();

    window.addEventListener('resize', onResize);
    document.addEventListener('mousemove', (e) => {
        mouseX = (e.clientX - window.innerWidth / 2) / 50; // INCREASED SENSITIVITY
        mouseY = (e.clientY - window.innerHeight / 2) / 50; // INCREASED SENSITIVITY
    });

    // Initialize Matrix Effects
    document.querySelectorAll('[data-matrix]').forEach(el => {
        matrixElements.push({
            el: el,
            originalText: el.innerText,
            isAnimating: false
        });
    });

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const item = matrixElements.find(m => m.el === entry.target);
                if (item && !item.isAnimating) shuffleText(item);
            }
        });
    }, { threshold: 0.1 });

    matrixElements.forEach(item => observer.observe(item.el));

    renderer.setAnimationLoop(animate);
}

function shuffleText(item) {
    item.isAnimating = true;
    item.el.classList.add('shuffling'); // ADD CLASS
    let iteration = 0;
    const interval = setInterval(() => {
        item.el.innerText = item.originalText.split('')
            .map((char, index) => {
                if (index < iteration) return item.originalText[index];
                return chars[Math.floor(Math.random() * chars.length)];
            })
            .join('');

        if (iteration >= item.originalText.length) {
            clearInterval(interval);
            item.isAnimating = false;
            item.el.classList.remove('shuffling'); // REMOVE CLASS
        }
        iteration += 1 / 3;
    }, 30);
}

function updateHUD(scrollProgress) {
    // Update Time
    const now = new Date();
    const timeStr = now.getHours().toString().padStart(2, '0') + ':' +
        now.getMinutes().toString().padStart(2, '0') + ':' +
        now.getSeconds().toString().padStart(2, '0');
    const timeEl = document.getElementById('hud-time');
    if (timeEl) timeEl.textContent = timeStr;

    // Update Scroll
    const scrollEl = document.getElementById('hud-scroll');
    if (scrollEl) scrollEl.textContent = `${Math.round(scrollProgress * 100)}%`;
}

function loadModel() {
    const loadingManager = new THREE.LoadingManager();

    loadingManager.onProgress = (url, itemsLoaded, itemsTotal) => {
        const progress = (itemsLoaded / itemsTotal) * 100;
        const bar = document.getElementById('loader-bar');
        const percent = document.getElementById('loader-percent');
        if (bar) bar.style.width = `${progress}%`;
        if (percent) percent.textContent = `${Math.round(progress)}%`;
        addTerminalLine(`FETCHING_ASSET: ${url.split('/').pop()}... [OK]`, 'success');
    };

    loadingManager.onLoad = () => {
        addTerminalLine('ALL_ASSETS_LOADED_SUCCESSFULLY', 'success');
        addTerminalLine('INITIALIZING_3D_SCENE...', 'info');
        addTerminalLine('READY_TO_DEPLOY', 'success');
        addTerminalLine('DAEMON_START...', 'success');

        setTimeout(() => {
            const preloader = document.getElementById('preloader');
            if (preloader) preloader.classList.add('fade-out');
        }, 1200);
    };

    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('./assets/libs/draco/'); // LOCAL DECODER
    const loader = new GLTFLoader(loadingManager);
    loader.setDRACOLoader(dracoLoader);

    loader.load(CONFIG.modelUrl, function (gltf) {
        model = gltf.scene;
        model.scale.set(CONFIG.modelScale, CONFIG.modelScale, CONFIG.modelScale);
        model.position.set(4, -4, 0); // CENTERED BETTER FOR SIZE
        scene.add(model);
        mixer = new THREE.AnimationMixer(model);
        if (gltf.animations.length > 0) mixer.clipAction(gltf.animations[0]).play();
    });
}

function createParticles() {
    const geometry = new THREE.BufferGeometry();

    // TYPED ARRAYS FOR "GOD SPEED" MEMORY ACCESS
    const positions = new Float32Array(CONFIG.particleCount * 3);
    const colors = new Float32Array(CONFIG.particleCount * 3);

    for (let i = 0; i < CONFIG.particleCount; i++) {
        const i3 = i * 3;
        const radius = Math.random() * CONFIG.spread;
        const theta = Math.random() * Math.PI * 2;
        const phi = (Math.random() - 0.5) * 0.4;

        positions[i3] = radius * Math.cos(theta);
        positions[i3 + 1] = phi * CONFIG.spread + (Math.random() - 0.5) * 15;
        positions[i3 + 2] = radius * Math.sin(theta);

        const color = new THREE.Color(CONFIG.colors[Math.floor(Math.random() * CONFIG.colors.length)]);
        colors[i3] = color.r;
        colors[i3 + 1] = color.g;
        colors[i3 + 2] = color.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const canvas = document.createElement('canvas');
    canvas.width = 64; canvas.height = 64;
    const ctx = canvas.getContext('2d');
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.2, 'rgba(255,255,255,0.7)');
    gradient.addColorStop(0.5, 'rgba(255,255,255,0.2)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, 64, 64);
    const texture = new THREE.CanvasTexture(canvas);

    const material = new THREE.PointsMaterial({
        size: 0.12,
        map: texture,
        vertexColors: true,
        transparent: true,
        opacity: 0.7,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
    });

    particles = new THREE.Points(geometry, material);
    scene.add(particles);
}

function onResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    const delta = clock.getDelta();
    if (mixer) mixer.update(delta);

    const scrollY = window.scrollY;
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollProgress = scrollHeight > 0 ? scrollY / scrollHeight : 0;

    // MATH OPTIMIZATION: One-time calculation
    targetX += (mouseX - targetX) * 0.1;
    targetY += (mouseY - targetY) * 0.1;

    const camX = targetX * 1.2;
    const camY = (5 - (targetY * 1.2)) - (scrollProgress * 20);

    camera.position.set(camX, camY, 16);
    camera.lookAt(0, - (scrollProgress * 8), 0);

    if (particles) {
        particles.rotation.y += 0.001;
        particles.rotation.x += 0.0002;
        particles.position.y = scrollProgress * 5;
    }

    if (model) {
        const isMobile = window.innerWidth <= 768;
        model.rotation.set(
            targetY * 0.1,
            model.rotation.y + 0.005,
            -targetX * 0.1
        );

        if (isMobile) {
            model.position.x = 0; // CENTER ON MOBILE
            model.position.y = -2 - (scrollProgress * 6);
            model.scale.set(0.008, 0.008, 0.012); // SLIGHTLY SQUASHED FOR DYNAMIC EFFECT
        } else {
            model.position.x = 4;
            model.position.y = -3 - (scrollProgress * 10);
            model.scale.set(CONFIG.modelScale, CONFIG.modelScale, CONFIG.modelScale);
        }
    }

    updateHUD(scrollProgress);
    renderer.render(scene, camera);
}

document.addEventListener('DOMContentLoaded', init);

// Smooth scroll
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        document.querySelector(this.getAttribute('href'))?.scrollIntoView({ behavior: 'smooth' });
    });
});
