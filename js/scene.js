/**
 * CENTAURO VR - Scene Manager
 * Three.js scene setup, rendering, and core 3D management
 */

import * as THREE from 'three';

export class SceneManager {
    constructor(app) {
        this.app = app;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.clock = new THREE.Clock();
        this.isPaused = false;
        this.particles = null;
        this.particleOriginalPositions = null;
    }
    
    async init() {
        this.createScene();
        this.createCamera();
        this.createRenderer();
        this.createLights();
        this.createEnvironment();
        this.setupVRRenderer();
    }
    
    createScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0a0f);
        this.scene.fog = new THREE.FogExp2(0x0a0a0f, 0.008);
    }
    
    createCamera() {
        const aspect = window.innerWidth / window.innerHeight;
        this.camera = new THREE.PerspectiveCamera(70, aspect, 0.1, 500);
        this.camera.position.set(0, 1.6, 3);
        this.camera.lookAt(0, 1.6, 0);
    }
    
    createRenderer() {
        const canvas = this.app.elements.webglCanvas;
        this.renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            stencil: false,
            depth: true
        });
        
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = false;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.0;
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.renderer.physicallyCorrectLights = true;
        this.renderer.xr.enabled = true;
    createLights() {
        const ambient = new THREE.AmbientLight(0x222233, 0.5);
        this.scene.add(ambient);
        const sunLight = new THREE.DirectionalLight(0xffeecc, 0.8);
        sunLight.position.set(10, 20, 10);
        this.scene.add(sunLight);
        const orangeLight = new THREE.PointLight(0xFF6B00, 2, 30);
        orangeLight.position.set(-10, 5, -10);
        this.scene.add(orangeLight);
        const cyanLight = new THREE.PointLight(0x00D4FF, 1.5, 25);
        cyanLight.position.set(10, 5, 10);
        this.scene.add(cyanLight);
        const goldLight = new THREE.PointLight(0xFFD700, 1, 20);
        goldLight.position.set(0, 8, -15);
        this.scene.add(goldLight);
        const hemiLight = new THREE.HemisphereLight(0x00FFFF, 0xFF6B00, 0.3);
        this.scene.add(hemiLight);
    }
    createEnvironment() {
        const groundGeometry = new THREE.PlaneGeometry(200, 200);
        const groundMaterial = new THREE.MeshStandardMaterial({ color: 0x12121a, metalness: 0.1, roughness: 0.9 });
        const ground = new THREE.Mesh(groundGeometry, groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.scene.add(ground);
        
        const gridHelper = new THREE.GridHelper(100, 100, 0xFF6B00, 0x333344);
        gridHelper.material.opacity = 0.1;
        gridHelper.material.transparent = true;
        gridHelper.position.y = 0.01;
        this.scene.add(gridHelper);
        
        this.createSkyDome();
        this.createParticles();
    }
    
    createSkyDome() {
        const geometry = new THREE.SphereGeometry(150, 32, 16);
        const material = new THREE.MeshBasicMaterial({ color: 0x050510, side: THREE.BackSide, transparent: true, opacity: 0.8 });
        const sky = new THREE.Mesh(geometry, material);
        this.scene.add(sky);
    }
    createParticles() {
        const particleCount = this.app.settings.particlesEnabled ? 2000 : 0;
        if (particleCount === 0) return;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        const sizes = new Float32Array(particleCount);
        const alphas = new Float32Array(particleCount);
        const colorOptions = [new THREE.Color(0xFF6B00), new THREE.Color(0x00D4FF), new THREE.Color(0xFFD700), new THREE.Color(0x39FF14)];
        for (let i = 0; i < particleCount; i++) {
            const radius = 20 + Math.random() * 80;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
            positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) + 10;
            positions[i * 3 + 2] = radius * Math.cos(phi);
            const color = colorOptions[Math.floor(Math.random() * colorOptions.length)];
            colors[i * 3] = color.r; colors[i * 3 + 1] = color.g; colors[i * 3 + 2] = color.b;
            sizes[i] = Math.random() * 2 + 0.5;
            alphas[i] = Math.random() * 0.5 + 0.1;
        }
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
        geometry.setAttribute('alpha', new THREE.BufferAttribute(alphas, 1));
        const material = new THREE.PointsMaterial({ size: 1, vertexColors: true, transparent: true, opacity: 0.6, sizeAttenuation: true, depthWrite: false, blending: THREE.AdditiveBlending });
        this.particles = new THREE.Points(geometry, material);
        this.scene.add(this.particles);
        this.particleOriginalPositions = positions.slice();
    }
    setupVRRenderer() {
        this.renderer.xr.addEventListener('sessionstart', () => this.app.onVRSessionStart());
        this.renderer.xr.addEventListener('sessionend', () => this.app.onVRSessionEnd());
    }
    
    startRenderLoop() { this.animate(); }
    
    animate = () => {
        if (this.isPaused) return;
        const delta = this.clock.getDelta();
        const elapsed = this.clock.getElapsedTime();
        if (this.particles) this.updateParticles(delta, elapsed);
        this.app.managers.hologram?.update(delta, elapsed);
        this.app.managers.showroom?.update(delta, elapsed);
        this.app.managers.navigation?.update(delta);
        this.renderer.render(this.scene, this.camera);
        this.app.managers.performance?.frameStart();
        requestAnimationFrame(this.animate);
    };
    
    updateParticles(delta, elapsed) {
        const positions = this.particles.geometry.attributes.position.array;
        const originalPositions = this.particleOriginalPositions;
        for (let i = 0; i < positions.length; i += 3) {
            positions[i + 1] = originalPositions[i + 1] + Math.sin(elapsed * 0.5 + i * 0.01) * 0.5;
            positions[i] = originalPositions[i] + Math.cos(elapsed * 0.3 + i * 0.01) * 0.3;
            const x = positions[i], z = positions[i + 2], angle = delta * 0.02;
            positions[i] = x * Math.cos(angle) - z * Math.sin(angle);
            positions[i + 2] = x * Math.sin(angle) + z * Math.cos(angle);
        }
        this.particles.geometry.attributes.position.needsUpdate = true;
        this.particles.rotation.y += delta * 0.001;
    }
    
    onResize() {
        const w = window.innerWidth, h = window.innerHeight;
        this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
        this.renderer.setSize(w, h); this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    }
    
    pause() { this.isPaused = true; }
    resume() { this.isPaused = false; this.animate(); }
    
    onSettingsChange(key, value) {
        if (key === 'particlesEnabled') {
            if (value && !this.particles) this.createParticles();
            else if (!value && this.particles) { this.scene.remove(this.particles); this.particles.geometry.dispose(); this.particles.material.dispose(); this.particles = null; }
        } else if (key === 'shadowsEnabled') { this.renderer.shadowMap.enabled = value; }
        else if (key === 'graphicsQuality') { this.applyQualitySettings(value); }
    }
    
    applyQualitySettings(quality) {
        const isMobile = /Android|iPhone|iPad|iPod|Quest/i.test(navigator.userAgent);
        switch (quality) {
            case 'low': this.renderer.setPixelRatio(1); this.renderer.shadowMap.enabled = false; break;
            case 'medium': this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5)); break;
            case 'high': this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); break;
            default: this.applyQualitySettings(isMobile ? 'medium' : 'high');
        }
    }
    
    getScene() { return this.scene; }
    getCamera() { return this.camera; }
    getRenderer() { return this.renderer; }
    
    dispose() {
        this.renderer.dispose();
        this.scene.traverse(obj => { if (obj.geometry) obj.geometry.dispose(); if (obj.material) { if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose()); else obj.material.dispose(); } });
    }
}
        this.renderer.xr.setReferenceSpaceType('local-floor');
    }
