/**
 * CENTAURO VR - Future Running Showroom
 * Main Entry Point
 */

import { SceneManager } from './scene.js';
import { ShowroomManager } from './showroom.js';
import { NavigationManager } from './navigation.js';
import { InteractionManager } from './interaction.js';
import { VRController } from './vr-controller.js';
import { ProductManager } from './products.js';
import { HologramManager } from './hologram.js';
import { PerformanceMonitor } from './performance.js';

class CentauroVR {
    constructor() {
        this.version = '1.0.0';
        this.managers = {};
        this.isInitialized = false;
        this.isVRMode = false;
        this.currentArea = 'entrada';
        this.settings = this.loadSettings();
        this.elements = {};
        this.loadingProgress = 0;
    }
    
    async init() {
        try {
            this.cacheDOMElements();
            this.setupEventListeners();
            this.applySettings();
            this.showLoadingScreen();
            await this.initializeManagers();
            await this.managers.products.loadProducts();
            await this.managers.showroom.build();
            this.managers.navigation.setup();
            this.managers.interaction.setup();
            await this.managers.vr.setup();
            this.managers.scene.startRenderLoop();
            this.managers.performance.start();
            this.hideLoadingScreen();
            this.openModal('welcome');
            this.isInitialized = true;
            console.log('🏃 Centauro VR initialized successfully!');
        } catch (error) {
            console.error('Failed to initialize Centauro VR:', error);
            this.showError('Falha ao inicializar a experiência VR. Recarregue a página.');
        }
    }
    
    cacheDOMElements() {
        this.elements = {
            app: document.getElementById('app'),
            loadingScreen: document.getElementById('loading-screen'),
            loadingBar: document.getElementById('loading-bar'),
            loadingText: document.getElementById('loading-text'),
            loadingParticles: document.getElementById('loading-particles'),
            vrEnterBtn: document.getElementById('vr-enter-btn'),
            helpBtn: document.getElementById('help-btn'),
            settingsBtn: document.getElementById('settings-btn'),
            hudNav: document.getElementById('hud-nav'),
            statusDot: document.getElementById('status-dot'),
            statusText: document.getElementById('status-text'),
            infoPanel: document.getElementById('info-panel'),
            panelTitle: document.getElementById('panel-title'),
            panelContent: document.getElementById('panel-content'),
            panelClose: document.getElementById('panel-close'),
            productDetail: document.getElementById('product-detail'),
            detailCategory: document.getElementById('detail-category'),
            detailName: document.getElementById('detail-name'),
            detailBrand: document.getElementById('detail-brand'),
            detailDescription: document.getElementById('detail-description'),
            detailImage: document.getElementById('shoe-image'),
            detailClose: document.getElementById('detail-close'),
            specsGrid: document.getElementById('specs-grid'),
            techTags: document.getElementById('tech-tags'),
            detailUsageText: document.getElementById('detail-usage-text'),
            detailStrengthsList: document.getElementById('detail-strengths-list'),
            comparisonPanel: document.getElementById('comparison-panel'),
            comparisonClose: document.getElementById('comparison-close'),
            selectedShoes: document.getElementById('selected-shoes'),
            shoePicker: document.getElementById('shoe-picker'),
            comparisonTable: document.getElementById('comparison-table'),
            comparisonTbody: document.getElementById('comparison-tbody'),
            welcomeModal: document.getElementById('welcome-modal'),
            helpModal: document.getElementById('help-modal'),
            settingsModal: document.getElementById('settings-modal'),
            startExperienceBtn: document.getElementById('start-experience'),
            enterVRWelcomeBtn: document.getElementById('enter-vr-welcome'),
            vrHint: document.getElementById('vr-hint'),
            minimapPlayer: document.getElementById('minimap-player'),
            helpClose: document.getElementById('help-close'),
            settingsClose: document.getElementById('settings-close')
        };
    }

    setupEventListeners() {
        this.elements.vrEnterBtn?.addEventListener('click', () => this.toggleVR());
        
        this.elements.hudNav?.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', () => this.changeArea(btn.dataset.area));
        });
        
        document.querySelectorAll('.minimap-area').forEach(area => {
            area.addEventListener('click', () => this.changeArea(area.dataset.area));
        });
        
        this.elements.panelClose?.addEventListener('click', () => this.hideInfoPanel());
        this.elements.detailClose?.addEventListener('click', () => this.hideProductDetail());
        this.elements.comparisonClose?.addEventListener('click', () => this.hideComparison());
        
        this.elements.helpClose?.addEventListener('click', () => this.closeModal('help'));
        this.elements.settingsClose?.addEventListener('click', () => this.closeModal('settings'));
        
        this.elements.startExperienceBtn?.addEventListener('click', () => this.closeModal('welcome'));
        this.elements.enterVRWelcomeBtn?.addEventListener('click', () => {
            this.closeModal('welcome');
            this.toggleVR();
        });
        
        this.elements.helpBtn?.addEventListener('click', () => this.openModal('help'));
        this.elements.settingsBtn?.addEventListener('click', () => this.openModal('settings'));
        
        document.querySelectorAll('#settings-modal select, #settings-modal input').forEach(input => {
            input.addEventListener('change', (e) => this.updateSettings(e.target.id, e.target.value));
        });
        
        document.getElementById('reset-settings')?.addEventListener('click', () => this.resetSettings());
        
        window.addEventListener('resize', () => this.onWindowResize());
        document.addEventListener('visibilitychange', () => this.onVisibilityChange());
        document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));
    }
    
    async initializeManagers() {
        const loadingSteps = [
            { name: 'scene', factory: () => new SceneManager(this) },
            { name: 'products', factory: () => new ProductManager(this) },
            { name: 'hologram', factory: () => new HologramManager(this) },
            { name: 'showroom', factory: () => new ShowroomManager(this) },
            { name: 'navigation', factory: () => new NavigationManager(this) },
            { name: 'interaction', factory: () => new InteractionManager(this) },
            { name: 'vr', factory: () => new VRController(this) },
            { name: 'performance', factory: () => new PerformanceMonitor(this) }
        ];
        
        for (let i = 0; i < loadingSteps.length; i++) {
            const step = loadingSteps[i];
            this.updateLoadingProgress((i / loadingSteps.length) * 80, `Inicializando ${step.name}...`);
            this.managers[step.name] = step.factory();
            await this.managers[step.name].init();
        }
        this.updateLoadingProgress(100, 'Finalizando...');
    }
    
    showLoadingScreen() {
        this.elements.loadingScreen?.classList.remove('hidden');
        this.createLoadingParticles();
    }
    
    hideLoadingScreen() {
        this.elements.loadingScreen?.classList.add('hidden');
        this.elements.app?.classList.remove('hidden');
    }
    
    createLoadingParticles() {
        const container = this.elements.loadingParticles;
        if (!container) return;
        container.innerHTML = '';
        for (let i = 0; i < 20; i++) {
            const particle = document.createElement('div');
            particle.className = 'loading-particle';
            particle.style.left = `${Math.random() * 100}%`;
            particle.style.animationDelay = `${Math.random() * 4}s`;
            particle.style.animationDuration = `${3 + Math.random() * 2}s`;
            container.appendChild(particle);
        }
    }
    
    updateLoadingProgress(percent, text) {
        this.loadingProgress = percent;
        if (this.elements.loadingBar) this.elements.loadingBar.style.width = `${percent}%`;
        if (this.elements.loadingText && text) this.elements.loadingText.textContent = text;
    }
    
    onWindowResize() {
        this.managers.scene?.onResize();
        this.managers.navigation?.onResize();
    }
    
    onVisibilityChange() {
        if (document.hidden) {
            this.managers.scene?.pause();
        } else {
            this.managers.scene?.resume();
        }
    }
    
    async toggleVR() {
        if (this.isVRMode) {
            await this.managers.vr.exitVR();
        } else {
            await this.managers.vr.enterVR();
        }
    }
    
    onVRSessionStart() {
        this.isVRMode = true;
        document.body.classList.add('vr-mode');
        this.updateVRStatus(true);
        this.elements.vrHint?.classList.add('hidden');
    }
    
    onVRSessionEnd() {
        this.isVRMode = false;
        document.body.classList.remove('vr-mode');
        this.updateVRStatus(false);
        this.elements.vrHint?.classList.remove('hidden');
    }
    
    updateVRStatus(active) {
        this.elements.statusDot?.classList.toggle('vr-active', active);
        this.elements.statusText?.textContent = active ? 'Realidade Virtual' : 'Modo Desktop';
        this.elements.vrEnterBtn?.innerHTML = active 
            ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 17H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2z"></path><line x1="9" y1="9" x2="15" y2="15"></line><line x1="15" y1="9" x2="9" y2="15"></line></svg><span>Sair VR</span>'
            : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 3l14 9-14 9V3zm14 0v18"></path></svg><span>VR</span>';
    }
    
    changeArea(areaId) {
        if (this.currentArea === areaId) return;
        this.currentArea = areaId;
        this.managers.navigation.navigateTo(areaId);
        this.managers.showroom.setActiveArea(areaId);
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.area === areaId);
        });
        document.querySelectorAll('.minimap-area').forEach(area => {
            area.classList.toggle('active', area.dataset.area === areaId);
        });
        this.updateMinimapPlayer(areaId);
    }
    
    updateMinimapPlayer(areaId) {
        const areaMap = { entrada: 0, galeria: 25, tecnologias: 50, comparacao: 75, destaques: 100 };
        const player = this.elements.minimapPlayer;
        if (player && areaMap[areaId] !== undefined) {
            player.style.bottom = `${areaMap[areaId]}%`;
        }
    }
    
    showProductDetail(productId) {
        const product = this.managers.products.getProduct(productId);
        if (!product) return;
        this.elements.detailCategory.textContent = product.category;
        this.elements.detailName.textContent = product.name;
        this.elements.detailBrand.textContent = product.brand;
        this.elements.detailDescription.textContent = product.description;
        this.elements.detailImage.src = product.image;
        this.elements.detailImage.alt = `${product.brand} ${product.name}`;
        this.elements.specsGrid.innerHTML = '';
        Object.entries(product.specs).forEach(([key, value]) => {
            const label = this.formatSpecLabel(key);
            const item = document.createElement('div');
            item.className = 'spec-item';
            item.innerHTML = `<div class="spec-label">${label}</div><div class="spec-value">${value}</div>`;
            this.elements.specsGrid.appendChild(item);
        });
        this.elements.techTags.innerHTML = '';
        product.technologies.forEach(tech => {
            const tag = document.createElement('span');
            tag.className = 'tech-tag';
            tag.textContent = tech;
            this.elements.techTags.appendChild(tag);
        });
        this.elements.detailUsageText.textContent = product.usage;
        this.elements.detailStrengthsList.innerHTML = '';
        product.strengths.forEach(strength => {
            const li = document.createElement('li');
            li.textContent = strength;
            this.elements.detailStrengthsList.appendChild(li);
        });
        this.elements.productDetail.classList.remove('hidden');
        this.elements.shoeImageContainer?.classList.add('scanning');
        this.managers.hologram.showProductScan(product);
        setTimeout(() => this.elements.shoeImageContainer?.classList.remove('scanning'), 2000);
    }
    
    formatSpecLabel(key) {
        const labels = { weight: 'Peso', drop: 'Drop', stackHeight: 'Altura do Stack', cushioningType: 'Tipo de Amortecimento', terrain: 'Terreno', distance: 'Distância Indicada', pronation: 'Pronação', riderProfile: 'Perfil do Corredor' };
        return labels[key] || key;
    }
    
    hideProductDetail() {
        this.elements.productDetail.classList.add('hidden');
        this.managers.hologram.hideProductScan();
    }

    showComparison() {
        this.elements.comparisonPanel.classList.remove('hidden');
        this.renderShoePicker();
        this.updateComparisonTable();
    }
    
    hideComparison() {
        this.elements.comparisonPanel.classList.add('hidden');
    }
    
    renderShoePicker() {
        const products = this.managers.products.getAllProducts();
        this.elements.shoePicker.innerHTML = '';
        products.forEach(product => {
            const div = document.createElement('div');
            div.className = 'picker-shoe';
            div.dataset.id = product.id;
            div.innerHTML = `<img src="${product.image}" alt="${product.name}" loading="lazy"><span class="picker-shoe-name">${product.name}</span><span class="picker-shoe-brand">${product.brand}</span>`;
            div.addEventListener('click', () => this.toggleShoeForComparison(product.id));
            this.elements.shoePicker.appendChild(div);
        });
    }
    
    toggleShoeForComparison(productId) {
        this.managers.interaction.toggleComparisonShoe(productId);
    }
    
    updateComparisonTable() {
        this.managers.interaction.updateComparisonTable();
    }
    
    showInfoPanel(title, content) {
        this.elements.panelTitle.textContent = title;
        this.elements.panelContent.innerHTML = content;
        this.elements.infoPanel.classList.remove('hidden');
    }
    
    hideInfoPanel() {
        this.elements.infoPanel.classList.add('hidden');
    }
    
    openModal(modalId) {
        const modal = this.elements[`${modalId}Modal`];
        if (modal) {
            modal.classList.remove('hidden');
            document.body.style.overflow = 'hidden';
            if (modalId === 'welcome') {
                this.elements.enterVRWelcomeBtn.disabled = !this.managers.vr.isVRSupported();
            }
        }
    }
    
    closeModal(modalId) {
        const modal = this.elements[`${modalId}Modal`];
        if (modal) {
            modal.classList.add('hidden');
            document.body.style.overflow = '';
        }
    }
    
    handleKeyboardShortcuts(event) {
        if (event.key === 'Escape') {
            if (!this.elements.productDetail.classList.contains('hidden')) this.hideProductDetail();
            else if (!this.elements.comparisonPanel.classList.contains('hidden')) this.hideComparison();
            else if (!this.elements.infoPanel.classList.contains('hidden')) this.hideInfoPanel();
            else {
                document.querySelectorAll('.modal:not(.hidden)').forEach(m => m.classList.add('hidden'));
                document.body.style.overflow = '';
            }
        }
        if (event.key >= '1' && event.key <= '5') {
            const areas = ['entrada', 'galeria', 'tecnologias', 'comparacao', 'destaques'];
            this.changeArea(areas[parseInt(event.key) - 1]);
        }
        if (event.key === 'h' || event.key === 'H') this.openModal('help');
        if (event.key === 's' || event.key === 'S') this.openModal('settings');
    }
    
    loadSettings() {
        const defaults = { graphicsQuality: 'auto', particlesEnabled: true, postprocessingEnabled: true, shadowsEnabled: false, vrMovementMode: 'teleport', handTrackingEnabled: true, vignetteEnabled: true, reduceMotion: false, language: 'pt-BR', hudEnabled: true, minimapEnabled: true, uiScale: 1 };
        try {
            const saved = localStorage.getItem('centauro-vr-settings');
            return saved ? { ...defaults, ...JSON.parse(saved) } : defaults;
        } catch { return defaults; }
    }
    
    saveSettings() {
        try { localStorage.setItem('centauro-vr-settings', JSON.stringify(this.settings)); } catch (e) { console.warn('Failed to save settings:', e); }
    }
    
    applySettings() {
        document.documentElement.style.setProperty('--ui-scale', this.settings.uiScale);
        document.body.classList.toggle('reduce-motion', this.settings.reduceMotion);
        document.body.classList.toggle('hud-hidden', !this.settings.hudEnabled);
        document.body.classList.toggle('minimap-hidden', !this.settings.minimapEnabled);
        Object.keys(this.settings).forEach(key => {
            const element = document.getElementById(key);
            if (element) {
                if (element.type === 'checkbox') element.checked = this.settings[key];
                else element.value = this.settings[key];
            }
        });
    }
    
    updateSettings(key, value) {
        const element = document.getElementById(key);
        if (element && element.type === 'checkbox') value = element.checked;
        this.settings[key] = value;
        this.saveSettings();
        this.applySettings();
        this.managers.scene?.onSettingsChange(key, value);
        this.managers.performance?.onSettingsChange(key, value);
    }
    
    resetSettings() {
        this.settings = this.loadSettings();
        this.applySettings();
        Object.keys(this.settings).forEach(key => {
            const element = document.getElementById(key);
            if (element) {
                if (element.type === 'checkbox') element.checked = this.settings[key];
                else element.value = this.settings[key];
            }
        });
    }
    
    showError(message) {
        this.hideLoadingScreen();
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: rgba(255, 51, 102, 0.9); color: white; padding: 2rem 3rem; border-radius: 16px; text-align: center; z-index: 10000; font-family: var(--font-ui); box-shadow: 0 0 40px rgba(255, 51, 102, 0.5);`;
        errorDiv.innerHTML = `<h2 style="font-family: var(--font-display); margin-bottom: 1rem;">Erro</h2><p>${message}</p><button onclick="location.reload()" style="margin-top: 1rem; padding: 0.5rem 2rem; background: white; color: #FF3366; border: none; border-radius: 8px; font-weight: 700; cursor: pointer;">Recarregar</button>`;
        document.body.appendChild(errorDiv);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.centauroVR = new CentauroVR();
    window.centauroVR.init();
});

export { CentauroVR };
    }
            ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 17H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2z"></path><line x1="9" y1="9" x2="15" y2="15"></line><line x1="15" y1="9" x2="9" y2="15"></line></svg><span>Sair VR</span>'
            : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 3l14 9-14 9V3zm14 0v18"></path></svg><span>VR</span>';
    }
