// tools/color_picker.js - REFACTORIZADO
(function() {
    'use strict';
    window.ContourTools = window.ContourTools || {};

    class ColorPicker {
        constructor() {
            this.dom = {
                colorPicker: document.getElementById('color-picker'),
                pickerHandle: document.getElementById('picker-handle'),
                // SLIDERS DE COLOR ELIMINADOS
                inputR: document.getElementById('input-r'),
                inputG: document.getElementById('input-g'),
                inputB: document.getElementById('input-b'),
                inputA: document.getElementById('input-a'),
                inputHex: document.getElementById('input-hex'),
                nativeColorInput: document.getElementById('native-color-input'),
                nativePickerBtn: document.getElementById('native-picker-btn'),
                
                // Referencias DOM para la paleta dinámica
                websafePaletteSwatches: document.getElementById('websafe-palette'),
                rowsInput: document.getElementById('rowsInput'),
                colsInput: document.getElementById('colsInput'),
                generatePaletteBtn: document.getElementById('generatePaletteBtn'),
                inputStartPercent: document.getElementById('input-start-percent'),
                inputEndPercent: document.getElementById('input-end-percent'),

                // Referencias DOM para la paleta personalizada
                customPaletteSwatches: document.getElementById('custom-palette'),
                addToPaletteBtn: document.getElementById('add-to-palette-btn'), 
            };

            this.color = { r: 0, g: 0, b: 0, a: 1 };
            this.hsv = { h: 0, s: 0, v: 0 };
            this.customPalette = this._loadCustomPalette();
            
            this._initEventListeners();
            
            if (this.dom.websafePaletteSwatches) this._renderWebsafePalette();
            if (this.dom.customPaletteSwatches) this._renderCustomPalette();
        }

        update(newColor) {
            this.color = { ...newColor };
            this.hsv = window.ContourTools.rgbToHsv(this.color.r, this.color.g, this.color.b);
            this.render();
        }

        render() {
            const { r, g, b, a } = this.color;
            const { h, s, v } = this.hsv;
            const { rgbToHex, hsvToRgb } = window.ContourTools;

            // --- Actualizar Inputs RGB/HEX ---
            if (this.dom.inputR) this.dom.inputR.value = r;
            if (this.dom.inputG) this.dom.inputG.value = g;
            if (this.dom.inputB) this.dom.inputB.value = b;
            if (this.dom.inputA) this.dom.inputA.value = Math.round(a * 100);
            if (this.dom.inputHex) this.dom.inputHex.value = rgbToHex(r, g, b);

            // --- Actualizar Picker Handle y Background ---
            if (this.dom.colorPicker) {
                 const pureHue = hsvToRgb(h, 100, 100);
                 this.dom.colorPicker.style.background = `linear-gradient(to top, black, transparent), linear-gradient(to right, white, rgb(${pureHue.r}, ${pureHue.g}, ${pureHue.b}))`;
            }
            if (this.dom.pickerHandle) {
                 this.dom.pickerHandle.style.left = `${s}%`;
                 this.dom.pickerHandle.style.top = `${100 - v}%`;
            }
            // Lógica de sliders de color eliminada.
        }

        _loadCustomPalette() {
            try {
                const savedPalette = localStorage.getItem('gradiantCustomPalette'); 
                return savedPalette ? JSON.parse(savedPalette) : [];
            } catch (e) {
                console.error("Error loading custom palette from localStorage", e);
                return [];
            }
        }
        
        _addCustomColor(color) {
            const colorForStorage = { r: color.r, g: color.g, b: color.b, a: 1 };
            
            if (this.customPalette.length >= 60) {
                 this.customPalette.shift();
            }
            this.customPalette.push(colorForStorage);
            localStorage.setItem('gradiantCustomPalette', JSON.stringify(this.customPalette));
            this._renderCustomPalette();
        }
 
        _removeCustomColor(colorToRemove) {
            const index = this.customPalette.findIndex(c => 
                c.r === colorToRemove.r && 
                c.g === colorToRemove.g && 
                c.b === colorToRemove.b
            );

            if (index > -1) {
                this.customPalette.splice(index, 1);
                localStorage.setItem('gradiantCustomPalette', JSON.stringify(this.customPalette));
                this._renderCustomPalette();
            }
        }

        _renderCustomPalette() {
            if (!this.dom.customPaletteSwatches) return;
            this.dom.customPaletteSwatches.innerHTML = '';
            this.customPalette.forEach(color => this._createSwatch(color, this.dom.customPaletteSwatches));
        }

        _renderWebsafePalette() {
            if (!this.dom.websafePaletteSwatches || !window.ContourTools.generateWebsafePalette) return;
            
            const rows = parseInt(this.dom.rowsInput?.value, 10) || 10;
            const cols = parseInt(this.dom.colsInput?.value, 10) || 24;
            const startPercent = parseInt(this.dom.inputStartPercent?.value, 10) || 0;
            const endPercent = parseInt(this.dom.inputEndPercent?.value, 10) || 100;

            const finalStartPercent = Math.max(0, Math.min(100, startPercent));
            const finalEndPercent = Math.max(0, Math.min(100, endPercent));

            this.dom.websafePaletteSwatches.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;

            const palette = window.ContourTools.generateWebsafePalette(rows, cols, finalStartPercent, finalEndPercent); 

            this.dom.websafePaletteSwatches.innerHTML = '';
            
            palette.forEach(color => this._createSwatch(color, this.dom.websafePaletteSwatches));
        }

        _initEventListeners() {
            // --- Eventos de Inputs ---
            if (this.dom.inputR) this.dom.inputR.addEventListener('change', () => this._handleRGBChange());
            if (this.dom.inputG) this.dom.inputG.addEventListener('change', () => this._handleRGBChange());
            if (this.dom.inputB) this.dom.inputB.addEventListener('change', () => this._handleRGBChange());
            if (this.dom.inputA) this.dom.inputA.addEventListener('change', e => this._handleAlphaChange(parseInt(e.target.value, 10)));
            if (this.dom.inputHex) this.dom.inputHex.addEventListener('change', e => this._handleHexChange(e.target.value));

            // Eventos nativos del selector
            if (this.dom.nativePickerBtn && this.dom.nativeColorInput) {
                this.dom.nativePickerBtn.addEventListener('click', () => this.dom.nativeColorInput.click());
                this.dom.nativeColorInput.addEventListener('input', e => this._handleHexChange(e.target.value));
            }
            
            // Evento para el nuevo botón "Añadir a Paleta"
            if (this.dom.addToPaletteBtn) {
                this.dom.addToPaletteBtn.addEventListener('click', () => this._addCustomColor(this.color));
            }


            // --- Eventos de Arrastre (Solo el picker principal) ---
            if (this.dom.colorPicker) this.dom.colorPicker.addEventListener('mousedown', e => this._handleSaturationValueDrag(e));
            
            // --- Eventos de Paleta ---
            if (this.dom.websafePaletteSwatches) {
                this.dom.websafePaletteSwatches.addEventListener('click', e => {
                    const swatch = e.target.closest('.palette-swatch');
                    if (!swatch) return;
                    
                    const r = parseInt(swatch.dataset.r, 10);
                    const g = parseInt(swatch.dataset.g, 10);
                    const b = parseInt(swatch.dataset.b, 10);
                    const colorSelection = { r, g, b, a: this.color.a }; 
                    const colorForStorage = { r, g, b, a: 1 }; 

                    if (e.detail === 2) { 
                        this._addCustomColor(colorForStorage);
                    } else { 
                        this._notifyChange(colorSelection);
                    }
                });
            }
            
            if (this.dom.customPaletteSwatches) {
                this.dom.customPaletteSwatches.addEventListener('click', e => { 
                    const swatch = e.target.closest('.palette-swatch');
                    if (!swatch) return;

                    const r = parseInt(swatch.dataset.r, 10);
                    const g = parseInt(swatch.dataset.g, 10);
                    const b = parseInt(swatch.dataset.b, 10);
                    const colorForRemoval = { r, g, b, a: 1 };
                    const colorForSelection = { r, g, b, a: this.color.a };

                    if (e.detail === 2) { 
                         this._removeCustomColor(colorForRemoval);
                    } else { 
                         this._notifyChange(colorForSelection);
                    }
                });
            }
            
            // Listener del botón: Regenerar paleta
            if (this.dom.generatePaletteBtn) {
                 this.dom.generatePaletteBtn.addEventListener('click', () => {
                     const numRows = parseInt(this.dom.rowsInput?.value, 10) || 0;
                     const numCols = parseInt(this.dom.colsInput?.value, 10) || 0;
                     if (numRows > 0 && numCols > 1) {
                         this._renderWebsafePalette();
                     } else {
                         console.error("Filas deben ser > 0 y Columnas > 1.");
                     }
                 });
            }
            
            if (this.dom.rowsInput) this.dom.rowsInput.addEventListener('change', () => this._renderWebsafePalette());
            if (this.dom.colsInput) this.dom.colsInput.addEventListener('change', () => this._renderWebsafePalette());
            if (this.dom.inputStartPercent) this.dom.inputStartPercent.addEventListener('change', () => this._renderWebsafePalette());
            if (this.dom.inputEndPercent) this.dom.inputEndPercent.addEventListener('change', () => this._renderWebsafePalette());
        }
        
        _createSwatch(color, container) {
            const swatchEl = document.createElement('div');
            swatchEl.className = 'palette-swatch';
            swatchEl.style.backgroundColor = `rgb(${color.r}, ${color.g}, ${color.b})`;
            swatchEl.dataset.r = color.r;
            swatchEl.dataset.g = color.g;
            swatchEl.dataset.b = color.b;
            container.appendChild(swatchEl);
        }

        _handleRGBChange() {
            const newColor = {
                r: parseInt(this.dom.inputR.value, 10),
                g: parseInt(this.dom.inputG.value, 10),
                b: parseInt(this.dom.inputB.value, 10),
            };
            this._notifyChange(newColor);
        }

        _handleAlphaChange(percent) {
            this._notifyChange({ a: percent / 100 });
        }

        _handleHexChange(hexValue) {
            this._notifyChange(window.ContourTools.hexToRgb(hexValue));
        }
        
        _handleSaturationValueDrag(e) {
            const onMouseMove = moveEvent => {
                const rect = this.dom.colorPicker.getBoundingClientRect();
                let s = Math.max(0, Math.min(100, ((moveEvent.clientX - rect.left) / rect.width) * 100));
                let v = Math.max(0, Math.min(100, 100 - ((moveEvent.clientY - rect.top) / rect.height) * 100));
                const newColor = window.ContourTools.hsvToRgb(this.hsv.h, s, v);
                this._notifyChange(newColor);
            };
            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', () => document.removeEventListener('mousemove', onMouseMove), { once: true });
            onMouseMove(e);
        }
        
        _notifyChange(newColorData) {
            const finalColor = { ...this.color, ...newColorData };
            if (newColorData.a === undefined) {
                 finalColor.a = this.color.a;
            }
            
            this.color = finalColor;
            this.hsv = window.ContourTools.rgbToHsv(this.color.r, this.color.g, this.color.b);
            this.render();

            const event = new CustomEvent('colorChange', {
                detail: { color: finalColor },
                bubbles: true,
                cancelable: true,
            });
            document.querySelector('.contour-generator').dispatchEvent(event);
        }
    }

    window.ContourTools.ColorPicker = ColorPicker;
})();