/**
 * CENTAURO VR - Showroom Manager (Simplified)
 */

import * as THREE from 'three';

export class ShowroomManager {
    constructor(app) {
        this.app = app;
        this.areas = {};
        this.productMeshes = [];
        this.activeArea = 'entrada';
    }
    
    async init() {
        this.defineAreas();
    }
    
    defineAreas() {
        this.areas = {
            entrada: { position: new THREE.Vector3(0, 0, 0), id: 'entrada' },
            galeria: { position: new THREE.Vector3(0, 0, -30), id: 'galeria' },
            tecnologias: { position: new THREE.Vector3(-30, 0, -30), id: 'tecnologias' },
            comparacao: { position: new THREE.Vector3(30, 0, -30), id: 'comparacao' },
            destaques: { position: new THREE.Vector3(0, 0, 30), id: 'destaques' }
        };
    }
    
    async build() {
        this.buildBasicScene();
    }
    
    buildBasicScene() {
        const scene = this.app.managers.scene.getScene();
        Object.values(this.areas).forEach(area => {
            const group = new THREE.Group();
            group.position.copy(area.position);
            const geo = new THREE.CylinderGeometry(12, 12, 0.2, 32);
            const mat = new THREE.MeshStandardMaterial({ color: 0x12121a, metalness: 0.2, roughness: 0.8 });
            const platform = new THREE.Mesh(geo, mat);
            platform.position.y = 0.1;
            platform.receiveShadow = true;
            group.add(platform);
            this.createAreaLabel(group, area.id);
            scene.add(group);
            area.group = group;
        });
        this.populateGaleria();
        this.populateTecnologias();
        this.populateComparacao();
    createAreaLabel(group, name) {
        const canvas = document.createElement('canvas');
        canvas.width = 512; canvas.height = 128;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = 'rgba(255,107,0,0.1)'; ctx.fillRect(0,0,512,128);
        ctx.font = 'bold 48px Orbitron, sans-serif'; ctx.fillStyle = '#FF6B00'; ctx.textAlign = 'center';
        ctx.fillText(name.toUpperCase(), 256, 80);
        const tex = new THREE.CanvasTexture(canvas);
        const spriteMat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
        const sprite = new THREE.Sprite(spriteMat);
        sprite.scale.set(8, 2, 1); sprite.position.set(0, 4, -8);
        group.add(sprite);
    }
    
    populateGaleria() {
        const area = this.areas.galeria;
        const products = this.app.managers.products.getAllProducts().slice(0, 8);
        products.forEach((product, i) => {
            const angle = (i / products.length) * Math.PI * 2;
            const radius = 10;
            const pos = new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
            const display = this.createProductDisplay(product, pos, angle + Math.PI/2);
            area.group.add(display);
        });
    }
    
    createProductDisplay(product, position, rotationY) {
        const group = new THREE.Group();
        group.position.copy(position); group.rotation.y = rotationY;
        const geo = new THREE.CylinderGeometry(1.5, 1.5, 0.1, 16);
        const mat = new THREE.MeshStandardMaterial({ color: 0x1a1a2e, metalness: 0.3, roughness: 0.6, transparent: true, opacity: 0.9 });
        const platform = new THREE.Mesh(geo, mat);
        platform.position.y = 0.5;
        group.add(platform);
        const aspect = 4/3;
        const planeGeo = new THREE.PlaneGeometry(2.5 * aspect, 2.5);
        const loader = new THREE.TextureLoader();
        const texture = loader.load(product.image);
        texture.colorSpace = THREE.SRGBColorSpace;
        const planeMat = new THREE.MeshBasicMaterial({ map: texture, transparent: true, opacity: 0.95, side: THREE.DoubleSide });
        const plane = new THREE.Mesh(planeGeo, planeMat);
        plane.position.y = 2; plane.lookAt(0, 2, -10);
        group.add(plane);
        platform.userData = { type: 'product', productId: product.id };
        plane.userData = { type: 'product', productId: product.id };
        this.productMeshes.push({ productId: product.id, group, platform, plane });
        return group;
    }
    populateTecnologias() {
        const area = this.areas.tecnologias;
        const techs = Object.values(this.app.managers.products.getTechnologies());
        techs.forEach((tech, i) => {
            const angle = (i / techs.length) * Math.PI * 2;
            const radius = 8;
            const pos = new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
            const station = this.createTechStation(tech, pos, angle + Math.PI/2);
            area.group.add(station);
        });
    }
    
    createTechStation(tech, position, rotationY) {
        const group = new THREE.Group();
        group.position.copy(position); group.rotation.y = rotationY;
        const geo = new THREE.CylinderGeometry(2, 2.5, 0.5, 8);
        const mat = new THREE.MeshStandardMaterial({ color: 0x1a1a2e, metalness: 0.4, roughness: 0.5 });
        const base = new THREE.Mesh(geo, mat);
        base.position.y = 0.25;
        group.add(base);
        const iconGeo = new THREE.OctahedronGeometry(0.8, 1);
        const iconMat = new THREE.MeshBasicMaterial({ color: 0x00D4FF, wireframe: true, transparent: true, opacity: 0.6 });
        const icon = new THREE.Mesh(iconGeo, iconMat);
        icon.position.y = 1.5;
        group.add(icon);
        icon.userData = { type: 'techIcon', floatSpeed: 0.5, rotationSpeed: 0.3 };
        base.userData = { type: 'techStation', techId: tech.id };
        return group;
    }
    
    populateComparacao() {
        const area = this.areas.comparacao;
        for (let i = 0; i < 3; i++) {
            const angle = (i - 1) * Math.PI / 3;
            const radius = 5;
            const pos = new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
            const pedestal = this.createComparisonPedestal(i, pos);
            area.group.add(pedestal);
        }
    }
    
    createComparisonPedestal(index, position) {
        const group = new THREE.Group();
        group.position.copy(position);
        const geo = new THREE.CylinderGeometry(1.5, 1.8, 1, 8);
        const mat = new THREE.MeshStandardMaterial({ color: 0x1a1a2e, metalness: 0.4, roughness: 0.5 });
        const base = new THREE.Mesh(geo, mat);
        base.position.y = 0.5;
        group.add(base);
        base.userData = { type: 'comparisonSlot', slotIndex: index };
        return group;
    }
    populateDestaques() {
        const area = this.areas.destaques;
        const products = this.app.managers.products.getHighlightProducts().slice(0, 4);
        products.forEach((product, i) => {
            const angle = (i / products.length) * Math.PI * 2;
            const radius = 6;
            const pos = new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
            const display = this.createHighlightDisplay(product, pos);
            area.group.add(display);
        });
    }
    
    createHighlightDisplay(product, position) {
        const group = new THREE.Group();
        group.position.copy(position);
        const geo = new THREE.CylinderGeometry(1.2, 1.5, 0.3, 16);
        const mat = new THREE.MeshStandardMaterial({ color: 0x1a1a2e, metalness: 0.5, roughness: 0.4, emissive: 0xFF6B00, emissiveIntensity: 0.1 });
        const platform = new THREE.Mesh(geo, mat);
        platform.position.y = 0.65;
        group.add(platform);
        const aspect = 4/3;
        const planeGeo = new THREE.PlaneGeometry(2 * aspect, 2);
        const loader = new THREE.TextureLoader();
        const texture = loader.load(product.image);
        texture.colorSpace = THREE.SRGBColorSpace;
        const planeMat = new THREE.MeshBasicMaterial({ map: texture, transparent: true, opacity: 1, side: THREE.DoubleSide });
        const plane = new THREE.Mesh(planeGeo, planeMat);
        plane.position.y = 2; plane.rotation.y = Math.PI;
        group.add(plane);
        platform.userData = { type: 'product', productId: product.id };
        plane.userData = { type: 'product', productId: product.id };
        this.productMeshes.push({ productId: product.id, group, platform, plane });
        return group;
    }
    
    setActiveArea(areaId) { this.activeArea = areaId; }
    
    update(delta, elapsed) {
        Object.values(this.areas).forEach(area => {
            if (area.group) {
                area.group.traverse(obj => {
                    if (obj.userData.type === 'techIcon') {
                        obj.position.y = 1.5 + Math.sin(elapsed * obj.userData.floatSpeed) * 0.2;
                        obj.rotation.y += delta * obj.userData.rotationSpeed;
                    }
                });
            }
        });
    }
    
    getProductMesh(productId) {
        return this.productMeshes.find(m => m.productId === productId);
    }
}
        this.populateDestaques();
    }
