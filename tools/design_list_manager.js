// tools/design_list_manager.js 
(function() {
    'use strict';
    window.ContourTools = window.ContourTools || {};
    const getRgbaString = (color) => `rgba(${color.r}, ${color.g}, ${color.b}, ${color.a})`;
    
    class DesignListManager {
        constructor(container) {
            this.container = container;
            this.state = { designs: this._loadDesigns(), activeDesignIndex: -1 };
            this._createUI();
            this._initEventListeners();
        }
        
        _loadDesigns() {
            try {
                const savedDesigns = localStorage.getItem('contourDesignList'); 
                // Asegura un array vacío si no existe o si el parseo falla
                return savedDesigns ? JSON.parse(savedDesigns) : [];
            } catch (e) {
                console.error("Error loading design list from localStorage", e);
                return [];
            }
        }
        
        _saveDesigns() {
            localStorage.setItem('contourDesignList', JSON.stringify(this.state.designs));
        }

        update(state) {
            // Recibe el estado actual (para poder añadirlo)
            this.currentState = state; 
            this.state.activeDesignIndex = state.activeDesignIndex;
            this.render();
        }

        _createUI() {
            this.container.classList.add('design-section'); 
            this.container.innerHTML = `
                <div class="list-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                    <p class="section-title" style="margin-bottom: 0;">PALETA PERSONALIZADA</p>
                    <button id="add-design-btn" title="Guardar Diseño Actual" class="layer-visualizer-btn">
                        <span class="material-symbols-outlined">add</span>
                    </button>
                </div>
                <div class="design-list-container" style="display: flex; gap: 4px; overflow-x: auto; padding: 4px 0;"></div>
            `;
            this.listContainer = this.container.querySelector('.design-list-container');
            this.addDesignBtn = this.container.querySelector('#add-design-btn');
        }

        render() {
            this.listContainer.innerHTML = '';
            
            this.state.designs.forEach((design, index) => {
                const itemEl = document.createElement('div');
                itemEl.className = 'design-swatch'; 
                itemEl.dataset.index = index;

                // CORRECCIÓN CLAVE: Determinar el border-radius
                let borderRadius = design.borderRadius;
                let cornerShape = design.cornerShape || 'initial';
                
                if (design.shapeType === 'superellipse') {
                    // Forzar a 50% de radio para que el corner-shape funcione correctamente en el swatch pequeño
                    borderRadius = '50%'; 
                }

                // Estilo para la muestra de diseño
                itemEl.style.cssText = `
                    width: 40px; 
                    height: 40px;
                    background-color: ${getRgbaString(design.backgroundColor)};
                    border-radius: ${borderRadius};
                    clip-path: ${design.clipPath};
                    corner-shape: ${cornerShape};
                    border: 1px solid var(--border-color);
                    box-shadow: ${design.boxShadow || 'none'};
                    flex-shrink: 0;
                    cursor: pointer;
                    transition: transform 0.1s;
                `;
                if (index === this.state.activeDesignIndex) {
                    itemEl.classList.add('active-design');
                    itemEl.style.borderColor = 'var(--active-blue)';
                    itemEl.style.boxShadow = '0 0 0 2px var(--active-blue)';
                }

                this.listContainer.appendChild(itemEl);
            });
        }
        
        _addCurrentDesign() {
             if (!this.currentState || !window.ContourTools.generateContourStyle) return;

             // Generar el estilo CSS para el estado actual
             const style = window.ContourTools.generateContourStyle(this.currentState);
             
             const newDesign = {
                // Almacenamos el estado relevante para recrear el diseño
                shapeType: this.currentState.shapeType,
                rX: this.currentState.rX,
                rY: this.currentState.rY,
                backgroundColor: this.currentState.backgroundColor,
                superellipseValue: this.currentState.superellipseValue,
                simpleBorderRadius: this.currentState.simpleBorderRadius,
                
                // Propiedades CSS para la visualización en la paleta
                borderRadius: style['border-radius'],
                clipPath: style['clip-path'],
                cornerShape: style['corner-shape'],
                boxShadow: style['box-shadow'], 
             };

             if (this.state.designs.length >= 20) {
                 this.state.designs.shift();
             }
             this.state.designs.push(newDesign);
             this._saveDesigns();
             this._dispatchEvent('designAction', { type: 'select', index: this.state.designs.length - 1 });
        }
        
        _applyDesign(index) {
            const design = this.state.designs[index];
            if (!design) return;
            
            // Revertir el estado de Contour Designer al diseño guardado
            this._dispatchEvent('designAction', { 
                type: 'apply', 
                designState: {
                    shapeType: design.shapeType,
                    rX: design.rX,
                    rY: design.rY,
                    backgroundColor: design.backgroundColor,
                    superellipseValue: design.superellipseValue,
                    simpleBorderRadius: design.simpleBorderRadius
                }
            });
        }

        _initEventListeners() {
            this.addDesignBtn.addEventListener('click', () => {
                this._addCurrentDesign();
            });

            this.listContainer.addEventListener('click', e => {
                const swatch = e.target.closest('.design-swatch');
                if (!swatch) return;
                
                const index = parseInt(swatch.dataset.index, 10);

                if (e.detail === 2) { 
                    // Doble click: Eliminar
                    this.state.designs.splice(index, 1);
                    this._saveDesigns();
                    this._dispatchEvent('designAction', { type: 'delete' });
                } else {
                    // Click simple: Aplicar
                    this._applyDesign(index);
                    this.state.activeDesignIndex = index;
                    this.render();
                }
            });
        }
        
        _dispatchEvent(eventName, detail) {
            const event = new CustomEvent(eventName, { detail, bubbles: true, cancelable: true });
            this.container.dispatchEvent(event);
        }
    }

    window.ContourTools.DesignListManager = DesignListManager;
})();