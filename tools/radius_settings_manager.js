// tools/radius_settings_manager.js
(function() {
    'use strict';
    window.ContourTools = window.ContourTools || {};

    class RadiusSettingsManager {
        constructor() {
            this.dom = {
                container: document.getElementById('radius-group'),
                ellipticContainer: document.getElementById('elliptic-inputs-container'), // NUEVO
                symmetricContainer: document.getElementById('symmetric-inputs-container'), // NUEVO
                modeEllipticBtn: document.getElementById('radius-mode-elliptic-btn'), // NUEVO
                modeSymmetricBtn: document.getElementById('radius-mode-symmetric-btn'), // NUEVO

                // Inputs para el eje X (Top Left, Top Right, Bottom Right, Bottom Left)
                inputTLX: document.getElementById('input-tl-x'),
                inputTRX: document.getElementById('input-tr-x'),
                inputBRX: document.getElementById('input-br-x'),
                inputBLX: document.getElementById('input-bl-x'),

                // Inputs para el eje Y (Top Left, Top Right, Bottom Right, Bottom Left)
                inputTLY: document.getElementById('input-tl-y'),
                inputTRY: document.getElementById('input-tr-y'),
                inputBRY: document.getElementById('input-br-y'),
                inputBLY: document.getElementById('input-bl-y'),
                
                // Nuevos Inputs Simétricos (top, bottom, left, right)
                inputSimpleTop: document.getElementById('input-simple-top'), // NUEVO
                inputSimpleBottom: document.getElementById('input-simple-bottom'), // NUEVO
                inputSimpleLeft: document.getElementById('input-simple-left'), // NUEVO
                inputSimpleRight: document.getElementById('input-simple-right'), // NUEVO
            };
            this.state = { 
                rX: [50, 50, 50, 50], 
                rY: [50, 50, 50, 50],
                radiusMode: 'elliptic', // NUEVO
                symmetricRadii: { top: 50, bottom: 50, left: 50, right: 50 } // NUEVO
            };
            this._initEventListeners();
        }

        update(state) {
            this.state.rX = state.rX || [0, 0, 0, 0];
            this.state.rY = state.rY || [0, 0, 0, 0];
            this.state.radiusMode = state.radiusMode; // NUEVO
            this.state.symmetricRadii = state.symmetricRadii; // NUEVO
            this.render();
        }

        render() {
            if (!this.dom.container) return;
            
            // Lógica de Renderizado y Toggle de Modo (NUEVO)
            const isElliptic = this.state.radiusMode === 'elliptic';
            if (this.dom.ellipticContainer) this.dom.ellipticContainer.style.display = isElliptic ? 'grid' : 'none';
            if (this.dom.symmetricContainer) this.dom.symmetricContainer.style.display = isElliptic ? 'none' : 'flex';

            if (this.dom.modeEllipticBtn) this.dom.modeEllipticBtn.classList.toggle('active', isElliptic);
            if (this.dom.modeSymmetricBtn) this.dom.modeSymmetricBtn.classList.toggle('active', !isElliptic);

            // Actualizar inputs del eje X (Elípticos)
            this.dom.inputTLX.value = this.state.rX[0];
            this.dom.inputTRX.value = this.state.rX[1];
            this.dom.inputBRX.value = this.state.rX[2];
            this.dom.inputBLX.value = this.state.rX[3];

            // Actualizar inputs del eje Y (Elípticos)
            this.dom.inputTLY.value = this.state.rY[0];
            this.dom.inputTRY.value = this.state.rY[1];
            this.dom.inputBRY.value = this.state.rY[2];
            this.dom.inputBLY.value = this.state.rY[3];
            
            // Actualizar Inputs Simétricos (NUEVO)
            if (this.dom.inputSimpleTop) this.dom.inputSimpleTop.value = this.state.symmetricRadii.top;
            if (this.dom.inputSimpleBottom) this.dom.inputSimpleBottom.value = this.state.symmetricRadii.bottom;
            if (this.dom.inputSimpleLeft) this.dom.inputSimpleLeft.value = this.state.symmetricRadii.left;
            if (this.dom.inputSimpleRight) this.dom.inputSimpleRight.value = this.state.symmetricRadii.right;
        }

        _initEventListeners() {
            if (!this.dom.container) return;

            // Escuchar cambios en todos los inputs numéricos elípticos
            this.dom.container.addEventListener('change', e => {
                const target = e.target;
                if (target.type === 'number' && target.dataset.prop && target.dataset.index) {
                    this._handleRadiusChange(target);
                }
            });

            // Escuchar 'input' para una actualización más rápida (inputs elípticos)
            this.dom.container.addEventListener('input', e => {
                const target = e.target;
                if (target.type === 'number' && target.dataset.prop && target.dataset.index) {
                    this._handleRadiusChange(target, true);
                }
            });
            
            // NUEVO: Listeners de Modo Toggle
            if (this.dom.modeEllipticBtn) {
                this.dom.modeEllipticBtn.addEventListener('click', () => {
                    this._dispatchEvent('settingChange', { setting: 'radiusMode', value: 'elliptic' });
                });
            }
            if (this.dom.modeSymmetricBtn) {
                this.dom.modeSymmetricBtn.addEventListener('click', () => {
                    this._dispatchEvent('settingChange', { setting: 'radiusMode', value: 'symmetric' });
                });
            }
            
            // NUEVO: Listeners de Inputs Simétricos
            if (this.dom.symmetricContainer) {
                 this.dom.symmetricContainer.addEventListener('change', e => {
                    const target = e.target;
                    if (target.type === 'number' && target.classList.contains('simple-radius-input-new')) {
                        this._handleSymmetricRadiusChange(target);
                    }
                 });
                 this.dom.symmetricContainer.addEventListener('input', e => {
                    const target = e.target;
                    if (target.type === 'number' && target.classList.contains('simple-radius-input-new')) {
                        this._handleSymmetricRadiusChange(target, true);
                    }
                 });
            }
        }

        _handleRadiusChange(inputElement, isInputEvent = false) {
            const prop = inputElement.dataset.prop; // 'rX' o 'rY'
            const index = parseInt(inputElement.dataset.index, 10); // 0, 1, 2, 3
            let value = parseFloat(inputElement.value);

            // Asegurar que el valor esté entre 0 y 100
            value = Math.max(0, Math.min(100, value));
            inputElement.value = value;

            // Actualizar la matriz local de estado
            let newRX = [...this.state.rX];
            let newRY = [...this.state.rY];

            if (prop === 'rX') {
                newRX[index] = value;
            } else if (prop === 'rY') {
                newRY[index] = value;
            }

            // Notificar al estado central
            this._dispatchEvent('settingChange', {
                setting: 'radius',
                value: { rX: newRX, rY: newRY },
                isInputEvent 
            });
        }
        
        // NUEVO: Handler para inputs simétricos
        _handleSymmetricRadiusChange(inputElement) {
             const prop = inputElement.dataset.simpleProp; // 'top', 'bottom', 'left', 'right'
             let value = parseFloat(inputElement.value);

             // Clamp value
             value = Math.max(0, Math.min(100, value));
             inputElement.value = value;

             let newSymmetricRadii = { ...this.state.symmetricRadii };
             newSymmetricRadii[prop] = value;

             // Notificar al estado central
             this._dispatchEvent('settingChange', {
                 setting: 'symmetricRadius',
                 value: newSymmetricRadii,
             });
        }

        _dispatchEvent(eventName, detail) {
            const event = new CustomEvent(eventName, { detail, bubbles: true, cancelable: true });
            this.dom.container.dispatchEvent(event);
        }
    }

    window.ContourTools.RadiusSettingsManager = RadiusSettingsManager;
})();