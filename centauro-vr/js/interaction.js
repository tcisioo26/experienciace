/**
 * CENTAURO VR - Interaction Manager
 */

import * as THREE from 'three';

export class InteractionManager {
    constructor(app) {
        this.app = app;
        this.camera = null;
        this.scene = null;
        this.renderer = null;
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.selectedProduct = null;
        this.comparisonShoes = [];
        this.hoveredObject = null;
    }
    
    async init() {
        this.camera = this.app.managers.scene.getCamera();
        this.scene = this.app.managers.scene.getScene();
        this.renderer = this.app.managers.scene.getRenderer();
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        this.renderer.domElement.addEventListener('click', (e) => this.onClick(e));
        this.renderer.domElement.addEventListener('mousemove', (e) => this.onMouseMove(e));
        this.renderer.domElement.addEventListener('touchstart', (e) => this.onTouchStart(e));
    }
    
    onClick(event) {
        if (this.app.isVRMode) return;
        this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        this.raycast();
    }
    
    onTouchStart(event) {
        if (this.app.isVRMode) return;
        const touch = event.touches[0];
        this.mouse.x = (touch.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(touch.clientY / window.innerHeight) * 2 + 1;
        this.raycast();
    }
    
    onMouseMove(event) {
        if (this.app.isVRMode) return;
        this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        this.raycastHover();
    }
    
    raycast() {
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.scene.children, true);
        for (const intersect of intersects) {
            const obj = intersect.object;
            if (obj.userData.type === 'product') { this.selectProduct(obj.userData.productId); return; }
            else if (obj.userData.type === 'techStation') { this.showTechInfo(obj.userData.techId); return; }
            else if (obj.userData.type === 'comparisonSlot') { this.handleComparisonSlot(obj.userData.slotIndex); return; }
            else if (obj.userData.type === 'areaMarker') { this.app.changeArea(obj.userData.area); return; }
        }
    }
    
    raycastHover() {
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.scene.children, true);
        if (this.hoveredObject && this.hoveredObject.material) { this.hoveredObject.material.emissiveIntensity = 0; }
        for (const intersect of intersects) {
            const obj = intersect.object;
            if (obj.userData.type === 'product' && obj.material) {
                obj.material.emissiveIntensity = 0.3;
                obj.material.emissive.setHex(0xFF6B00);
                this.hoveredObject = obj;
                this.renderer.domElement.style.cursor = 'pointer';
                return;
            }
        }
        this.hoveredObject = null;
    selectProduct(productId) {
        this.selectedProduct = productId;
        this.app.showProductDetail(productId);
    }
    
    showTechInfo(techId) {
        const tech = this.app.managers.products.getTechnology(techId);
        if (!tech) return;
        let content = `<h3>${tech.name}</h3><p>${tech.description}</p><h4>Exemplos:</h4><ul>`;
        tech.examples.forEach(ex => content += `<li>${ex}</li>`);
        content += '</ul>';
        this.app.showInfoPanel(tech.name, content);
    }
    
    handleComparisonSlot(slotIndex) {
        if (this.selectedProduct) this.toggleComparisonShoe(this.selectedProduct, slotIndex);
        else this.app.showComparison();
    }
    
    toggleComparisonShoe(productId, slotIndex = null) {
        const index = this.comparisonShoes.indexOf(productId);
        if (index >= 0) this.comparisonShoes.splice(index, 1);
        else if (this.comparisonShoes.length < 3) {
            if (slotIndex !== null && slotIndex < 3) this.comparisonShoes[slotIndex] = productId;
            else this.comparisonShoes.push(productId);
        }
        this.updateComparisonUI();
    }
    
    updateComparisonUI() {
        const container = this.app.elements.selectedShoes;
        if (!container) return;
        container.innerHTML = '';
        this.comparisonShoes.forEach((id, i) => {
            const product = this.app.managers.products.getProduct(id);
            if (!product) return;
            const div = document.createElement('div');
            div.className = 'selected-shoe';
            div.innerHTML = `<img src="${product.image}" alt="${product.name}"><div class="selected-shoe-info"><div class="selected-shoe-name">${product.name}</div><div class="selected-shoe-brand">${product.brand}</div></div><button class="remove-selected" data-index="${i}">×</button>`;
            container.appendChild(div);
        });
        document.querySelectorAll('.picker-shoe').forEach(el => {
            el.classList.toggle('selected', this.comparisonShoes.includes(el.dataset.id));
        });
        this.updateComparisonTable();
    }
    
    updateComparisonTable() {
        const tbody = this.app.elements.comparisonTbody;
        if (!tbody) return;
        const specs = ['weight', 'drop', 'stackHeight', 'cushioningType', 'terrain', 'distance', 'pronation', 'riderProfile'];
        const labels = { weight: 'Peso', drop: 'Drop', stackHeight: 'Stack Height', cushioningType: 'Amortecimento', terrain: 'Terreno', distance: 'Distância', pronation: 'Pronação', riderProfile: 'Perfil' };
        tbody.innerHTML = '';
        specs.forEach(spec => {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td>${labels[spec] || spec}</td>`;
            this.comparisonShoes.forEach((id, i) => {
                const product = this.app.managers.products.getProduct(id);
                const td = document.createElement('td');
                td.textContent = product ? product.specs[spec] || '—' : '—';
                tr.appendChild(td);
            });
            while (tr.children.length < 4) tr.appendChild(document.createElement('td'));
            tbody.appendChild(tr);
        });
        this.comparisonShoes.forEach((id, i) => {
            const product = this.app.managers.products.getProduct(id);
            const col = document.getElementById(`col-${i + 1}`);
            if (col && product) col.innerHTML = `<img src="${product.image}" alt="" style="width:40px;height:40px;object-fit:contain;border-radius:4px"><br><strong>${product.name}</strong><br><small>${product.brand}</small>`;
        });
    }
    
    setup() { this.updateComparisonUI(); }
}
        this.renderer.domElement.style.cursor = 'default';
    }
