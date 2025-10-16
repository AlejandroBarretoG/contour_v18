// tools/contour_settings_manager.js - REFACTORIZADO
(function() {
    'use strict';
    window.ContourTools = window.ContourTools || {};

    class ContourSettingsManager {
        constructor() {
            this.dom = {
                settingsContainer: document.getElementById('contour-settings'),
                shapeType: document.getElementById('shape-type'),
                radiusGroup: document.getElementById('radius-group'),
                simpleRadiusGroup: document.getElementById('simple-radius-group'),
                superellipseGroup: document.getElementById('superellipse-group'),
            };
            this.state = null;
            this._initEventListeners();
        }

        update(state) {
            this.state = state;
            this.render();
        }

        render() {
            if (!this.state || !this.dom.settingsContainer) return;

            const { shapeType, rX } = this.state;

            this.dom.shapeType.value = shapeType;
            
            // Sincronizar UI de Radius Simple
            if (this.dom.simpleRadiusGroup) {
                this.dom.simpleRadiusGroup.querySelectorAll('.simple-radius-input').forEach(input => {
                    const index = parseInt(input.dataset.cornerIndex, 10);
                    input.value = rX[index];
                });
            }

            // Mostrar/Ocultar grupos de settings
            this.dom.radiusGroup.style.display = shapeType === 'rounded' ? 'flex' : 'none';
            this.dom.simpleRadiusGroup.style.display = shapeType === 'radius-contour' ? 'flex' : 'none';
            this.dom.superellipseGroup.style.display = shapeType === 'superellipse' ? 'flex' : 'none';
        }

        _handleEvent(e) {
            const target = e.target;
            const idToSettingMap = {
                'shape-type': 'shapeType',
                'superellipse-slider': 'superellipseValue',
                'simple-radius-slider': 'simpleBorderRadius',
            };
            const setting = idToSettingMap[target.id];

            if (setting) {
                const value = (target.type === 'range' || target.type === 'number') ? parseFloat(target.value) : target.value;
                this._dispatchEvent('settingChange', { setting, value });
            }
            
            // Manejar cambio en inputs de radius simple
            if (target.classList.contains('simple-radius-input')) {
                const index = parseInt(target.dataset.cornerIndex, 10);
                let value = parseFloat(target.value);
                value = Math.max(0, Math.min(100, value)); // Clamp value
                target.value = value;
                
                const newRX = [...this.state.rX];
                newRX[index] = value;
                
                this._dispatchEvent('settingChange', {
                    setting: 'radius',
                    value: { rX: newRX, rY: this.state.rY }
                });
            }
        }

        _initEventListeners() {
            if (!this.dom.settingsContainer) return;

            this.dom.settingsContainer.addEventListener('input', e => {
                if (e.target.type === 'range') this._handleEvent(e);
            });
            this.dom.settingsContainer.addEventListener('change', e => {
                 if (e.target.type !== 'range') this._handleEvent(e);
            });
        }

        _dispatchEvent(eventName, detail) {
            if (!this.dom.settingsContainer) return;
            const event = new CustomEvent(eventName, { detail, bubbles: true, cancelable: true });
            this.dom.settingsContainer.dispatchEvent(event);
        }
    }

    window.ContourTools.ContourSettingsManager = ContourSettingsManager;
})();