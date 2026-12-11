/**
 * CENTAURO VR - Product Manager
 * Loads and manages product catalog data
 */

export class ProductManager {
    constructor(app) {
        this.app = app;
        this.products = [];
        this.technologies = {};
        this.loaded = false;
    }
    
    async init() {
        await this.loadProducts();
    }
    
    async loadProducts() {
        try {
            const response = await fetch('./data/products.json');
            if (!response.ok) throw new Error('Failed to load products');
            const data = await response.json();
            
            this.products = data.products || [];
            this.technologies = data.technologies || {};
            this.brands = data.brands || [];
            this.categories = data.categories || [];
            this.loaded = true;
            
            console.log(`Loaded ${this.products.length} products`);
        } catch (error) {
            console.error('Error loading products:', error);
            this.loadFallbackProducts();
        }
    }
    
    loadFallbackProducts() {
        // Minimal fallback data
        this.products = [
            { id: 'nike-pegasus-41', name: 'Pegasus 41', brand: 'Nike', category: 'Daily Trainer', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&h=600&fit=crop', description: 'Versatile daily trainer', technologies: ['ReactX', 'Zoom Air'], specs: { weight: '272g', drop: '10mm', distance: '5km-Marathon' }, usage: 'Daily training', strengths: ['Durable', 'Versatile'] }
        ];
        this.technologies = { cushioning: { name: 'Amortecimento', description: 'Impact absorption', examples: ['ReactX'] } };
        this.loaded = true;
    }
    
    getAllProducts() { return this.products; }
    
    getProduct(id) { return this.products.find(p => p.id === id); }
    
    getProductsByBrand(brand) { return this.products.filter(p => p.brand === brand); }
    
    getProductsByCategory(category) { return this.products.filter(p => p.category === category); }
    
    getHighlightProducts() { return this.products.filter(p => p.highlight); }
    
    getTechnologies() { return this.technologies; }
    
    getTechnology(id) { return this.technologies[id]; }
    
    getBrands() { return this.brands; }
    getCategories() { return this.categories; }
    
    searchProducts(query) {
        const q = query.toLowerCase();
        return this.products.filter(p => 
            p.name.toLowerCase().includes(q) || 
            p.brand.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q)
        );
    }
}
