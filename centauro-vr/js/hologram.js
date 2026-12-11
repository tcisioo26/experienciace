/**
 * CENTAURO VR - Hologram Manager
 */

import * as THREE from 'three';

export class HologramManager {
    constructor(app) {
        this.app = app;
        this.scene = null;
        this.holograms = [];
    }
    
    async init() {
        this.scene = this.app.managers.scene.getScene();
    }
    
    showProductScan(product) {
        const mesh = this.app.managers.showroom.getProductMesh(product.id);
        if (mesh && mesh.plane) this.createScanLine(mesh.plane);
        this.createDataParticles(product);
    }
    
    createScanLine(plane) {
        const geo = new THREE.PlaneGeometry(plane.geometry.parameters.width, 0.05);
        const mat = new THREE.MeshBasicMaterial({ color: 0x00FFFF, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
        const scanLine = new THREE.Mesh(geo, mat);
        scanLine.position.y = -plane.geometry.parameters.height / 2;
        plane.add(scanLine);
        const startY = -plane.geometry.parameters.height / 2;
        const endY = plane.geometry.parameters.height / 2;
        const duration = 2000;
        const startTime = Date.now();
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = elapsed / duration;
            if (progress >= 1) { plane.remove(scanLine); scanLine.geometry.dispose(); scanLine.material.dispose(); return; }
            scanLine.position.y = startY + (endY - startY) * progress;
            scanLine.material.opacity = Math.sin(progress * Math.PI) * 0.8;
            requestAnimationFrame(animate);
        };
    createDataParticles(product) {
        const count = 30;
        const geo = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);
        const sizes = new Float32Array(count);
        for (let i = 0; i < count; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 2;
            positions[i * 3 + 1] = Math.random() * 3 + 1;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 2;
            const color = new THREE.Color(Math.random() > 0.5 ? 0xFF6B00 : 0x00D4FF);
            colors[i * 3] = color.r; colors[i * 3 + 1] = color.g; colors[i * 3 + 2] = color.b;
            sizes[i] = Math.random() * 0.1 + 0.05;
        }
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
        const mat = new THREE.PointsMaterial({ size: 0.1, vertexColors: true, transparent: true, opacity: 1, sizeAttenuation: true, blending: THREE.AdditiveBlending });
        const particles = new THREE.Points(geo, mat);
        this.scene.add(particles);
        const startTime = Date.now(); const duration = 3000;
        const animate = () => {
            const elapsed = Date.now() - startTime; const progress = elapsed / duration;
            if (progress >= 1) { this.scene.remove(particles); geo.dispose(); mat.dispose(); return; }
            const positions = geo.attributes.position.array;
            for (let i = 0; i < positions.length; i += 3) positions[i + 1] += 0.01;
            geo.attributes.position.needsUpdate = true;
            mat.opacity = 1 - progress; mat.size = 0.1 * (1 - progress * 0.5);
            requestAnimationFrame(animate);
        };
        animate();
    }
    
    hideProductScan() {}
    
    update(delta, elapsed) {
        this.holograms.forEach(holo => { if (holo.update) holo.update(delta, elapsed); });
    }
    
    createTechHologram(position, tech) {
        const group = new THREE.Group(); group.position.copy(position);
        const geo = new THREE.OctahedronGeometry(1, 1);
        const mat = new THREE.MeshBasicMaterial({ color: 0x00D4FF, wireframe: true, transparent: true, opacity: 0.6 });
        const icon = new THREE.Mesh(geo, mat); group.add(icon);
        icon.userData = { type: 'holoIcon', rotationSpeed: 0.5 };
        for (let i = 0; i < 3; i++) {
            const ringGeo = new THREE.TorusGeometry(1.5 + i * 0.3, 0.02, 8, 64);
            const ringMat = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xFF6B00 : 0x00D4FF, transparent: true, opacity: 0.4 });
            const ring = new THREE.Mesh(ringGeo, ringMat);
            ring.rotation.x = Math.PI / 2; ring.position.y = i * 0.5;
            group.add(ring);
            ring.userData = { type: 'dataRing', speed: 0.2 + i * 0.1, direction: i % 2 === 0 ? 1 : -1 };
        }
        this.scene.add(group); this.holograms.push(group);
        return group;
    }
}
        animate();
    }
