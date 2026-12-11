/**
 * CENTAURO VR - Navigation Manager
 */

import * as THREE from 'three';

export class NavigationManager {
    constructor(app) {
        this.app = app;
        this.camera = null;
        this.renderer = null;
        this.keys = { w: false, a: false, s: false, d: false, shift: false };
        this.moveSpeed = 5;
        this.runMultiplier = 2;
        this.mouseSensitivity = 0.002;
        this.euler = new THREE.Euler(0, 0, 0, 'YXZ');
        this.pointerLocked = false;
        this.position = new THREE.Vector3(0, 1.6, 3);
        this.targetPosition = new THREE.Vector3();
        this.touchJoystick = { x: 0, y: 0, active: false };
    }
    
    async init() {
        this.camera = this.app.managers.scene.getCamera();
        this.renderer = this.app.managers.scene.getRenderer();
        this.setupDesktopControls();
    }
    
    setupDesktopControls() {
        document.addEventListener('keydown', (e) => this.onKeyDown(e));
        document.addEventListener('keyup', (e) => this.onKeyUp(e));
        this.renderer.domElement.addEventListener('click', () => {
            if (!this.app.isVRMode) this.renderer.domElement.requestPointerLock();
        });
        document.addEventListener('pointerlockchange', () => {
            this.pointerLocked = document.pointerLockElement === this.renderer.domElement;
        });
        document.addEventListener('mousemove', (e) => this.onMouseMove(e));
        this.setupTouchControls();
    }
    
    setupTouchControls() {
        let touchStart = null;
        this.renderer.domElement.addEventListener('touchstart', (e) => {
            if (this.app.isVRMode) return;
            touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
            this.touchJoystick.active = true;
        }, { passive: true });
        this.renderer.domElement.addEventListener('touchmove', (e) => {
            if (!this.touchJoystick.active || this.app.isVRMode) return;
            e.preventDefault();
            const dx = e.touches[0].clientX - touchStart.x;
            const dy = e.touches[0].clientY - touchStart.y;
            this.touchJoystick.x = Math.max(-1, Math.min(1, dx / 100));
            this.touchJoystick.y = Math.max(-1, Math.min(1, dy / 100));
        }, { passive: false });
        this.renderer.domElement.addEventListener('touchend', () => {
            this.touchJoystick.active = false;
            this.touchJoystick.x = 0; this.touchJoystick.y = 0;
        });
    }
    
    onKeyDown(e) { const k = e.key.toLowerCase(); if (k in this.keys) this.keys[k] = true; if (k === 'shift') this.keys.shift = true; }
    setup() {
        this.position.copy(this.camera.position);
        this.targetPosition.copy(this.position);
    }
    
    navigateTo(areaId) {
        const area = this.app.managers.showroom.areas[areaId];
        if (!area) return;
        this.targetPosition.copy(area.position);
        this.targetPosition.y = 1.6;
        this.targetPosition.z += 5;
    }
    
    update(delta) {
        if (this.app.isVRMode) this.updateVRNavigation(delta);
        else this.updateDesktopNavigation(delta);
        this.camera.position.lerp(this.targetPosition, delta * 5);
    }
    
    updateDesktopNavigation(delta) {
        const speed = this.moveSpeed * (this.keys.shift ? this.runMultiplier : 1) * delta;
        const direction = new THREE.Vector3();
        const forward = new THREE.Vector3();
        this.camera.getWorldDirection(forward);
        forward.y = 0; forward.normalize();
        const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0));
        if (this.keys.w) direction.add(forward);
        if (this.keys.s) direction.sub(forward);
        if (this.keys.a) direction.sub(right);
        if (this.keys.d) direction.add(right);
        if (this.touchJoystick.active) {
            direction.addScaledVector(forward, -this.touchJoystick.y);
            direction.addScaledVector(right, this.touchJoystick.x);
        }
        if (direction.length() > 0) {
            direction.normalize().multiplyScalar(speed);
            this.targetPosition.add(direction);
            this.targetPosition.y = 1.6;
        }
    }
    
    updateVRNavigation(delta) { this.position.copy(this.camera.position); }
    
    teleportTo(position) { this.targetPosition.copy(position); this.targetPosition.y = 1.6; this.camera.position.copy(this.targetPosition); }
    
    onResize() {}
    
    getPosition() { return this.position; }
    getDirection() { const dir = new THREE.Vector3(); this.camera.getWorldDirection(dir); return dir; }
}
    onKeyUp(e) { const k = e.key.toLowerCase(); if (k in this.keys) this.keys[k] = false; if (k === 'shift') this.keys.shift = false; }
    onMouseMove(e) { if (!this.pointerLocked || this.app.isVRMode) return; this.euler.setFromQuaternion(this.camera.quaternion); this.euler.y -= e.movementX * this.mouseSensitivity; this.euler.x -= e.movementY * this.mouseSensitivity; this.euler.x = Math.max(-Math.PI/2, Math.min(Math.PI/2, this.euler.x)); this.camera.quaternion.setFromEuler(this.euler); }
