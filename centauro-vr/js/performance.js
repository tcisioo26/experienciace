/**
 * CENTAURO VR - Performance Monitor
 * Tracks FPS, frame time, and rendering stats
 */

export class PerformanceMonitor {
    constructor(app) {
        this.app = app;
        this.stats = {
            fps: 0,
            frameTime: 0,
            drawCalls: 0,
            triangles: 0,
            geometries: 0,
            textures: 0
        };
        this.frameCount = 0;
        this.lastTime = performance.now();
        this.fpsHistory = [];
        this.maxHistory = 60;
        this.lowFPSWarning = false;
    }
    
    async init() {
        this.start();
    }
    
    start() {
        this.lastTime = performance.now();
        requestAnimationFrame(() => this.update());
    }
    
    update() {
        const now = performance.now();
        const delta = now - this.lastTime;
        this.lastTime = now;
        
        this.frameCount++;
        this.stats.frameTime = delta;
        this.stats.fps = 1000 / delta;
        
        this.fpsHistory.push(this.stats.fps);
        if (this.fpsHistory.length > this.maxHistory) this.fpsHistory.shift();
        
        // Update renderer info if available
        const renderer = this.app.managers.scene?.getRenderer();
        if (renderer && renderer.info) {
            this.stats.drawCalls = renderer.info.render.calls;
            this.stats.triangles = renderer.info.render.triangles;
            this.stats.geometries = renderer.info.memory.geometries;
            this.stats.textures = renderer.info.memory.textures;
        }
        
        // Check for low FPS
        if (this.stats.fps < 30 && !this.lowFPSWarning) {
            this.lowFPSWarning = true;
            this.app.showInfoPanel('Performance', '<p>FPS baixo detectado. Considere reduzir a qualidade gráfica nas configurações.</p>');
        } else if (this.stats.fps > 45) {
            this.lowFPSWarning = false;
        }
        
        // Update UI if settings modal is open
        this.updateUI();
        
        requestAnimationFrame(() => this.update());
    }
    
    frameStart() {
        // Called at start of frame for timing
    }
    
    updateUI() {
        const fpsEl = document.getElementById('fps-value');
        const frameTimeEl = document.getElementById('frame-time-value');
        const drawCallsEl = document.getElementById('draw-calls-value');
        const trianglesEl = document.getElementById('triangles-value');
        
        if (fpsEl) fpsEl.textContent = Math.round(this.stats.fps);
        if (frameTimeEl) frameTimeEl.textContent = this.stats.frameTime.toFixed(2);
        if (drawCallsEl) drawCallsEl.textContent = this.stats.drawCalls;
        if (trianglesEl) trianglesEl.textContent = this.stats.triangles.toLocaleString();
    }
    
    getStats() { return { ...this.stats }; }
    
    getAverageFPS() {
        if (this.fpsHistory.length === 0) return 0;
        return this.fpsHistory.reduce((a, b) => a + b, 0) / this.fpsHistory.length;
    }
    
    onSettingsChange(key, value) {
        // React to settings changes
    }
}
