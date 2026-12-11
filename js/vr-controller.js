/**
 * CENTAURO VR - VR Controller (Simplified)
 */

import * as THREE from 'three';

export class VRController {
    constructor(app) {
        this.app = app;
        this.renderer = null;
        this.camera = null;
        this.scene = null;
        this.controllers = [];
        this.raycasters = [];
        this.tempMatrix = new THREE.Matrix4();
        this.isPresenting = false;
    }
    
    async init() {
        this.renderer = this.app.managers.scene.getRenderer();
        this.camera = this.app.managers.scene.getCamera();
        this.scene = this.app.managers.scene.getScene();
    }
    
    async setup() {
        if (!navigator.xr) return false;
        return await navigator.xr.isSessionSupported('immersive-vr');
    }
    
    isVRSupported() {
        return navigator.xr && navigator.xr.isSessionSupported;
    }
    
    async enterVR() {
        if (this.isPresenting) return;
        try {
            await this.renderer.xr.startSession('immersive-vr', { requiredFeatures: ['local-floor'], optionalFeatures: ['hand-tracking'] });
            this.isPresenting = true;
            this.setupControllers();
            document.body.classList.add('vr-mode');
        } catch (error) {
            console.error('Failed to enter VR:', error);
            this.app.showError('Não foi possível entrar em VR. Verifique o headset e suporte WebXR.');
        }
    }
    
    async exitVR() {
        if (!this.isPresenting) return;
        try {
            await this.renderer.xr.endSession();
            this.isPresenting = false;
            this.cleanupControllers();
            document.body.classList.remove('vr-mode');
        } catch (error) { console.error('Failed to exit VR:', error); }
    }
    
    setupControllers() {
        for (let i = 0; i < 2; i++) {
            const controller = this.renderer.xr.getController(i);
            controller.addEventListener('selectstart', (e) => this.onSelectStart(e));
            controller.addEventListener('selectend', (e) => this.onSelectEnd(e));
            this.controllers.push(controller);
            this.scene.add(controller);
            const raycaster = new THREE.Raycaster(); raycaster.far = 20;
            this.raycasters.push(raycaster);
        }
    }
    
    cleanupControllers() {
        this.controllers.forEach(c => this.scene.remove(c));
        this.controllers = []; this.raycasters = [];
    }
    
    onSelectStart(event) { this.handleControllerAction(event.target, 'select'); }
    onSelectEnd(event) { if (this.teleportMesh?.visible) this.confirmTeleport(); }
    
    handleControllerAction(controller, action) {
        const index = this.controllers.indexOf(controller);
        if (index < 0) return;
        const raycaster = this.raycasters[index];
        this.tempMatrix.identity().extractRotation(controller.matrixWorld);
        raycaster.ray.origin.setFromMatrixPosition(controller.matrixWorld);
        raycaster.ray.direction.set(0, 0, -1).applyMatrix4(this.tempMatrix);
        const intersects = raycaster.intersectObjects(this.scene.children, true);
        const hit = intersects.find(o => o.object.userData.type === 'product' || o.object.userData.type === 'techStation' || o.object.userData.type === 'comparisonSlot');
        if (hit) this.handleVRObjectSelection(hit.object);
    }
    
    handleVRObjectSelection(obj) {
        if (obj.userData.type === 'product') this.app.selectProduct(obj.userData.productId);
        else if (obj.userData.type === 'techStation') this.app.showTechInfo(obj.userData.techId);
        else if (obj.userData.type === 'comparisonSlot') this.app.handleComparisonSlot(obj.userData.slotIndex);
    }
    
    update() {
        if (!this.isPresenting) return;
        this.controllers.forEach((controller, i) => {
            const raycaster = this.raycasters[i];
            this.tempMatrix.identity().extractRotation(controller.matrixWorld);
            raycaster.ray.origin.setFromMatrixPosition(controller.matrixWorld);
            raycaster.ray.direction.set(0, 0, -1).applyMatrix4(this.tempMatrix);
        });
    }
}
