// tools/contour_app.js - REFACTORIZADO
(function() {
    'use strict';
    window.ContourTools = window.ContourTools || {};

    function _initializeManagers(dom) {
        const { ColorPicker, ContourSettingsManager, RadiusSettingsManager, ContourPreviewManager, DesignListManager } = window.ContourTools;
        
        const colorPicker = new ColorPicker();
        
        return {
            managers: {
                colorPicker: colorPicker,
                settingsManager: new ContourSettingsManager(),
                radiusManager: new RadiusSettingsManager(),
                previewManager: new ContourPreviewManager(dom.previewWrapper, dom.contourPreview, dom.previewOverlay),
                designManager: new DesignListManager(dom.designListContainer), 
            }
        };
    }

    const initialize = () => {
        const { generateContourStyle } = window.ContourTools;

        const dom = {
            contourGenerator: document.querySelector('.contour-generator'),
            previewWrapper: document.querySelector('.preview-wrapper'),
            contourPreview: document.getElementById('contour-preview'),
            previewOverlay: document.getElementById('contour-visualizer-overlay'),
            settingsContainer: document.getElementById('contour-settings'),
            superellipseSlider: document.getElementById('superellipse-slider'),
            simpleRadiusSlider: document.getElementById('simple-radius-slider'),
            superellipseValueDisplay: document.getElementById('superellipse-value'),
            simpleRadiusValueDisplay: document.getElementById('simple-radius-value'),
            visualizerToggleBtn: document.getElementById('visualizer-toggle-btn'),
            designListContainer: document.getElementById('design-list-section'),
        };

        if (!dom.contourGenerator) {
            console.error("Error Crítico: El DOM no está listo...");
            return;
        }

        let state = {
            shapeType: 'rounded',
            rX: [70, 50, 50, 50],
            rY: [50, 50, 50, 50],
            backgroundColor: { r: 131, g: 58, b: 180, a: 1 },
            activeColorType: 'background',
            superellipseValue: 1,
            simpleBorderRadius: 45,
            showVisualizer: true,
            activeDesignIndex: -1,
        };

        const { managers } = _initializeManagers(dom);

        function updateUI() {
            if (!generateContourStyle) return;
            const style = generateContourStyle(state);
            const preview = dom.contourPreview;
            Object.assign(preview.style, {
                backgroundColor: style['background-color'],
                borderRadius: style['border-radius'],
                clipPath: style['clip-path'],
                cornerShape: style['corner-shape'] || 'initial'
            });
            
            // Líneas eliminadas: preview.style.borderWidth/borderStyle/boxShadow = '0'/'none'

            Object.values(managers).forEach(manager => manager.update(state));

            // Sincronizar sliders y displays de superellipse
            if (dom.superellipseSlider) dom.superellipseSlider.value = state.superellipseValue;
            if (dom.simpleRadiusSlider) dom.simpleRadiusSlider.value = state.simpleBorderRadius;
            if (dom.superellipseValueDisplay) dom.superellipseValueDisplay.textContent = state.superellipseValue.toFixed(1);
            if (dom.simpleRadiusValueDisplay) dom.simpleRadiusValueDisplay.textContent = state.simpleBorderRadius;
            
            // Lógica del visualizador
            if (dom.visualizerToggleBtn) {
                 const icon = dom.visualizerToggleBtn.querySelector('.material-symbols-outlined');
                 if (state.showVisualizer) {
                     dom.visualizerToggleBtn.classList.add('active');
                     icon.textContent = 'grid_3x3'; 
                     dom.visualizerToggleBtn.title = 'Referencias Visuales Activas';
                 } else {
                     dom.visualizerToggleBtn.classList.remove('active');
                     icon.textContent = 'grid_3x3'; 
                     dom.visualizerToggleBtn.title = 'Referencias Visuales Inactivas';
                 }
            }
        }
        
        if (dom.visualizerToggleBtn) {
            dom.visualizerToggleBtn.addEventListener('click', () => {
                state.showVisualizer = !state.showVisualizer;
                updateUI();
            });
        }

        dom.settingsContainer.addEventListener('settingChange', e => {
            const { setting, value } = e.detail;
            if (state.hasOwnProperty(setting)) {
                state[setting] = value;
            } else if (setting === 'radius') {
                state.rX = value.rX;
                state.rY = value.rY;
            }
            updateUI();
        });

        dom.previewWrapper.addEventListener('previewInteraction', e => {
            const { type, value } = e.detail;

            if (type === 'radiusDrag') {
                state.rX = value.rX;
                state.rY = value.rY;
            } else if (type === 'superellipseDrag') {
                if (value.superellipseValue !== undefined) {
                    state.superellipseValue = value.superellipseValue;
                }
                if (value.simpleBorderRadius !== undefined) {
                    state.simpleBorderRadius = value.simpleBorderRadius;
                }
            }
            updateUI();
        });
        
        dom.designListContainer.addEventListener('designAction', e => {
            const { type, designState } = e.detail;
            if (type === 'apply') {
                state = { ...state, ...designState };
                updateUI();
            } else if (type === 'select' || type === 'delete') {
                if (e.detail.index !== undefined) {
                     state.activeDesignIndex = e.detail.index;
                }
                updateUI();
            }
        });


        document.addEventListener('colorChange', e => {
            const newColor = e.detail.color;
            state.backgroundColor = { ...newColor };
            updateUI();
        });

        state.activeColorType = 'background';
        updateUI();
    };

    window.ContourTools.initializeApp = initialize;
})();