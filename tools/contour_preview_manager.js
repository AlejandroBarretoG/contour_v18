// tools/contour_preview_manager.js
(function() {
    'use strict';
    window.ContourTools = window.ContourTools || {};

    class ContourPreviewManager {
        constructor(wrapperElement, previewElement, overlayElement) {
            this.dom = {
                wrapper: wrapperElement,
                preview: previewElement,
                overlay: overlayElement,
                // NUEVO: Referencias a los manejadores de arrastre
                handles: {
                    elliptic: overlayElement.querySelectorAll('[data-handle-type]'),
                    symmetric: overlayElement.querySelectorAll('[data-handle-type-sym]'),
                }
            };
            this.state = null;
            this.isDragging = false;
            this._initEventListeners();
        }

        update(state) {
            this.state = state;
            this.renderVisualizers();
        }

        renderVisualizers() {
            const { shapeType, superellipseValue, simpleBorderRadius } = this.state;
            
            // Si no hay estado, overlay, o showVisualizer es false, limpiamos y salimos.
            if (!this.state || !this.dom.overlay || !this.state.showVisualizer) {
                 if (this.dom.overlay) {
                     // Limpiar solo la rejilla (que se regenera)
                     this.dom.overlay.innerHTML = '';
                     this.dom.overlay.classList.remove('draggable');
                     // Ocultar todos los handles
                     [...this.dom.handles.elliptic, ...this.dom.handles.symmetric].forEach(h => h.style.display = 'none');
                 }
                 return;
            }

            this.dom.overlay.innerHTML = ''; // Limpiar la rejilla anterior
            this.dom.overlay.classList.remove('draggable');
            
            
            // --- Lógica de Manejadores (Handles) ---
            const isRounded = shapeType === 'rounded';
            const isEllipticMode = isRounded && this.state.radiusMode === 'elliptic';
            const isSymmetricMode = isRounded && this.state.radiusMode === 'symmetric';

            // Ocultar todos los handles por defecto
            [...this.dom.handles.elliptic, ...this.dom.handles.symmetric].forEach(h => h.style.display = 'none');

            if (['rounded', 'radius-contour', 'superellipse'].includes(shapeType)) {
                 this.dom.overlay.classList.add('draggable'); 
            }
            
            if (shapeType === 'rounded' || shapeType === 'radius-contour') {
                const grid = document.createElement('div');
                grid.className = 'radius-grid-overlay';
                for (let i = 0; i < 9; i++) {
                    const cell = document.createElement('div');
                    cell.className = 'grid-cell';
                    cell.dataset.index = i;
                    grid.appendChild(cell);
                }
                this.dom.overlay.appendChild(grid);

                // Posicionamiento y visibilidad de Handles de Radio
                if (isEllipticMode) {
                    // MODO ELÍPTICO (8 handles)
                    this.dom.handles.elliptic.forEach(h => {
                        const prop = h.dataset.rProp; // 'rX' o 'rY'
                        const index = parseInt(h.dataset.rIndex, 10);
                        const value = this.state[prop][index];

                        h.style.display = 'block';
                        h.style.left = h.style.right = h.style.top = h.style.bottom = 'auto'; // Reset

                        if (h.dataset.handleType.includes('h')) { // Horizontal (X-axis controls)
                             // Propiedad X (left/right) -> el valor es el % del radio X
                             h.style.left = (index === 0 || index === 3) ? `${value}%` : 'auto';
                             h.style.right = (index === 1 || index === 2) ? `${100 - value}%` : 'auto'; 
                             
                             // Posición Y (top/bottom)
                             h.style.top = (index === 0 || index === 1) ? '0%' : '100%';
                        } else { // Vertical (Y-axis controls)
                             // Propiedad Y (top/bottom) -> el valor es el % del radio Y
                             h.style.top = (index === 0 || index === 1) ? `${value}%` : 'auto';
                             h.style.bottom = (index === 2 || index === 3) ? `${100 - value}%` : 'auto';

                             // Posición X (left/right)
                             h.style.left = (index === 0 || index === 3) ? '0%' : '100%';
                        }
                    });

                } else if (isSymmetricMode) {
                    // MODO SIMÉTRICO (4 handles)
                    const { top, bottom, left, right } = this.state.symmetricRadii;
                    
                    this.dom.handles.symmetric.forEach(h => {
                        h.style.display = 'block';
                        h.style.left = h.style.right = h.style.top = h.style.bottom = 'auto'; // Reset

                        const type = h.dataset.handleTypeSym;
                        if (type === 'top') { // Superior (Left/Right horizontal position)
                            h.style.left = `${top}%`;
                            h.style.top = '0%';
                        } else if (type === 'bottom') { // Inferior (Left/Right horizontal position)
                            h.style.left = `${bottom}%`;
                            h.style.top = '100%';
                        } else if (type === 'left') { // Izquierdo (Top/Bottom vertical position)
                            h.style.top = `${left}%`;
                            h.style.left = '0%';
                        } else if (type === 'right') { // Derecho (Top/Bottom vertical position)
                            h.style.top = `${right}%`;
                            h.style.left = '100%';
                        }
                    });
                }
            } 
            // NUEVO: Visualizador para Superelipse
            else if (shapeType === 'superellipse') {
                const sketchGrid = document.createElement('div');
                sketchGrid.className = 'sketch-grid';
                sketchGrid.id = 'superellipse-sketch-grid'; 

                // Línea Horizontal (Radio - Y-axis)
                const hLine = document.createElement('div');
                hLine.className = 'sketch-grid-line horizontal';
                hLine.id = 'se-h-line';
                // Posición inicial basada en el radio
                const initialY = simpleBorderRadius / 1.5; 
                hLine.style.top = `${initialY}%`;
                
                // Línea Vertical (Curvatura - X-axis)
                const vLine = document.createElement('div');
                vLine.className = 'sketch-grid-line vertical';
                vLine.id = 'se-v-line';
                // Posición inicial basada en la curvatura
                const initialX = 50 + superellipseValue * 10;
                vLine.style.left = `${initialX}%`;
                
                sketchGrid.append(hLine, vLine);
                this.dom.overlay.appendChild(sketchGrid);
            }
        }

        _initEventListeners() {
            this.dom.overlay.addEventListener('mousedown', e => {
                // Verificar showVisualizer antes de iniciar el arrastre
                if (!this.state || !this.state.showVisualizer || !this.dom.overlay.classList.contains('draggable')) return;
                
                const rect = this.dom.wrapper.getBoundingClientRect(); 
                const target = e.target;
                const isRadiusMode = this.state.shapeType === 'rounded' || this.state.shapeType === 'radius-contour';

                // Si se hace click en la rejilla O en un manejador (ya que ambos están en el overlay)
                if ( (target.classList.contains('grid-cell') || target.classList.contains('handle')) && isRadiusMode) {
                    e.preventDefault();
                    this._startDrag(e, rect, target);
                }
                else if (this.state.shapeType === 'superellipse') {
                    e.preventDefault();
                    this._startDrag(e, rect, null);
                }
            });
        }

        _startDrag(e, rect, target) {
            this.isDragging = true;
            
            let dragType;
            const isRoundedMode = this.state.shapeType === 'rounded'; 
            
            // Determinar si el arrastre es por la rejilla o por el manejador.
            if (isRoundedMode) {
                dragType = 'radius-grid'; // Mantenemos este dragType para usar la lógica de los handles de radio
                
                // Si el target es un handle, lo usamos directamente. Si es una celda, usamos la lógica de celda.
                if (target.classList.contains('handle')) {
                    // Si el arrastre comienza en un handle, no necesitamos el índice de la celda.
                    // La lógica del drag() sabrá qué propiedad modificar basándose en el tipo de handle.
                } else if (!target.classList.contains('grid-cell')) {
                    // Esto evita arrastrar si se hace clic en el área vacía del overlay.
                    return;
                }
                
            } else if (this.state.shapeType === 'superellipse') {
                dragType = 'superellipse-area';
            } else {
                return; 
            }
            
            // El índice de la celda solo es relevante si el target es una 'grid-cell'
            const index = target && target.classList.contains('grid-cell') ? parseInt(target.dataset.index, 10) : null;
            
            const onMouseMove = (moveEvent) => {
                let x = Math.max(0, Math.min(100, ((moveEvent.clientX - rect.left) / rect.width) * 100));
                let y = Math.max(0, Math.min(100, ((moveEvent.clientY - rect.top) / rect.height) * 100));
                
                switch(dragType) {
                    case 'superellipse-area':
                        this._handleSuperellipseAreaDrag(x, y, moveEvent);
                        break;
                    case 'radius-grid':
                        // Si el clic inicial fue en la cuadrícula, usamos la lógica de cuadrícula.
                        if (target && target.classList.contains('grid-cell')) {
                            if (this.state.shapeType === 'rounded' && this.state.radiusMode === 'elliptic') {
                                this._handleEllipticRadiusGridDrag(index, x, y, moveEvent.ctrlKey);
                            } else if (this.state.shapeType === 'rounded' && this.state.radiusMode === 'symmetric') {
                                this._handleSymmetricRadiusGridDrag(index, x, y, moveEvent.ctrlKey);
                            } else {
                                this._handleEllipticRadiusGridDrag(index, x, y, moveEvent.ctrlKey); 
                            }
                        } else if (target && target.classList.contains('handle')) {
                            // Si el clic inicial fue en un handle, usamos la lógica de handle.
                            this._handleHandleDrag(target, x, y, moveEvent);
                        }
                        break;
                }
            };

            const onMouseUp = () => {
                this.isDragging = false;
                // Al soltar el click, restaurar opacidad de las líneas de superelipse (si es el modo)
                if (dragType === 'superellipse-area') {
                    const hLine = document.getElementById('se-h-line');
                    const vLine = document.getElementById('se-v-line');
                    if (hLine) hLine.style.opacity = 1;
                    if (vLine) vLine.style.opacity = 1;
                }
                document.removeEventListener('mousemove', onMouseMove);
                document.removeEventListener('mouseup', onMouseUp);
            };

            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', onMouseUp, { once: true });
            onMouseMove(e); 
        }

        // NUEVA FUNCIÓN: Maneja el arrastre directo sobre los handles
        _handleHandleDrag(handleElement, xPercent, yPercent, moveEvent) {
            let rX = [...this.state.rX];
            let rY = [...this.state.rY];
            let newSymmetricRadii = { ...this.state.symmetricRadii };

            if (this.state.radiusMode === 'elliptic') {
                const prop = handleElement.dataset.rProp; // 'rX' o 'rY'
                const index = parseInt(handleElement.dataset.rIndex, 10);
                const type = handleElement.dataset.handleType;

                let value = (type.includes('h')) ? xPercent : yPercent;

                // Para los handles de la derecha o inferiores, el valor es inverso (100 - valor)
                if (type === 'trh' || type === 'brh') value = 100 - value; // Derecha X
                if (type === 'brv' || type === 'blv') value = 100 - value; // Inferior Y
                
                if (prop === 'rX') {
                    rX[index] = Math.round(value);
                } else if (prop === 'rY') {
                    rY[index] = Math.round(value);
                }

                this._dispatchEvent('previewInteraction', { type: 'radiusDrag', value: { rX, rY } });
                
            } else if (this.state.radiusMode === 'symmetric') {
                const side = handleElement.dataset.handleTypeSym;
                
                if (side === 'top' || side === 'bottom') {
                     newSymmetricRadii[side] = Math.round(xPercent);
                } else if (side === 'left' || side === 'right') {
                     newSymmetricRadii[side] = Math.round(yPercent);
                }
                this._dispatchEvent('previewInteraction', { type: 'symmetricRadiusDrag', value: newSymmetricRadii });
            }
        }

        // RENOMBRADA: Lógica de arrastre original para el modo Elíptico (8 valores)
        _handleEllipticRadiusGridDrag(cellIndex, xPercent, yPercent, isCtrlPressed) {
            const cornerMap = { 0: 0, 1: -1, 2: 1, 3: -1, 4: 4, 5: -1, 6: 3, 7: -1, 8: 2 };
            let cornerIndex = cornerMap[cellIndex];

            if (cornerIndex === 4 || isCtrlPressed) {
                const newRx = Math.round(xPercent);
                const newRy = Math.round(yPercent);
                const rX = [newRx, newRx, newRx, newRx];
                const rY = [newRy, newRy, newRy, newRy];
                this._dispatchEvent('previewInteraction', { type: 'radiusDrag', value: { rX, rY } });
                return;
            }

            if (cornerIndex !== -1) {
                let rX = [...this.state.rX];
                let rY = [...this.state.rY];
                let newRXValue = xPercent;
                let newRYValue = yPercent;

                if (cornerIndex === 1 || cornerIndex === 2) newRXValue = 100 - xPercent;
                if (cornerIndex === 2 || cornerIndex === 3) newRYValue = 100 - yPercent;
                
                rX[cornerIndex] = Math.round(newRXValue);
                rY[cornerIndex] = Math.round(newRYValue);
                this._dispatchEvent('previewInteraction', { type: 'radiusDrag', value: { rX, rY } });
            }
        }
        
        // NUEVA: Lógica de arrastre para el modo Simétrico (4 valores)
        _handleSymmetricRadiusGridDrag(cellIndex, xPercent, yPercent, isCtrlPressed) {
            const cornerMap = { 0: 'tl', 1: 'tc', 2: 'tr', 3: 'ml', 4: 'mc', 5: 'mr', 6: 'bl', 7: 'bc', 8: 'br' };
            const corner = cornerMap[cellIndex];
            let newSymmetricRadii = { ...this.state.symmetricRadii };
            let newX = Math.round(xPercent);
            let newY = Math.round(yPercent);
            
            // Lógica basada en la posición del arrastre para inferir el ajuste simétrico (eje horizontal vs vertical)
            if (corner === 'mc' || isCtrlPressed) {
                // Arrastre universal: Ajusta Top/Bottom con X, Left/Right con Y (simétrico en el otro lado)
                newSymmetricRadii.top = newX;
                newSymmetricRadii.bottom = newX;
                newSymmetricRadii.left = newY;
                newSymmetricRadii.right = newY;
            } else if (corner === 'tl') {
                newSymmetricRadii.top = newX;
                newSymmetricRadii.left = newY;
            } else if (corner === 'tr') {
                newSymmetricRadii.top = newX;
                newSymmetricRadii.right = 100 - newY; // Invertido para reflejar la simetría
            } else if (corner === 'br') {
                newSymmetricRadii.bottom = 100 - newX;
                newSymmetricRadii.right = 100 - newY;
            } else if (corner === 'bl') {
                newSymmetricRadii.bottom = 100 - newX; // Invertido para reflejar la simetría
                newSymmetricRadii.left = newY;
            } else if (corner === 'tc') { // Top Center
                newSymmetricRadii.top = newX;
            } else if (corner === 'bc') { // Bottom Center
                newSymmetricRadii.bottom = 100 - newX;
            } else if (corner === 'ml') { // Middle Left
                newSymmetricRadii.left = newY;
            } else if (corner === 'mr') { // Middle Right
                newSymmetricRadii.right = 100 - newY;
            }

            this._dispatchEvent('previewInteraction', { type: 'symmetricRadiusDrag', value: newSymmetricRadii });
        }
        
        _handleSuperellipseAreaDrag(xPercent, yPercent, event) {
            const valueUpdate = {};
            const hLine = document.getElementById('se-h-line');
            const vLine = document.getElementById('se-v-line');
            
            if (event.ctrlKey) {
                // Ctrl (Curvatura - X-axis)
                valueUpdate.superellipseValue = parseFloat(((xPercent - 50) / 10).toFixed(2));
                // Ocultar línea Y (horizontal) y mostrar línea X (vertical)
                if (hLine) hLine.style.opacity = 0; 
                if (vLine) vLine.style.opacity = 1;
            } else if (event.shiftKey) {
                // Shift (Radio - Y-axis)
                valueUpdate.simpleBorderRadius = Math.round(yPercent * 1.5);
                // Ocultar línea X (vertical) y mostrar línea Y (horizontal)
                if (hLine) hLine.style.opacity = 1; 
                if (vLine) vLine.style.opacity = 0;
            } else {
                // Ambas
                valueUpdate.superellipseValue = parseFloat(((xPercent - 50) / 10).toFixed(2));
                valueUpdate.simpleBorderRadius = Math.round(yPercent * 1.5);
                // Mostrar ambas líneas
                if (hLine) hLine.style.opacity = 1; 
                if (vLine) vLine.style.opacity = 1;
            }

            // Mover las líneas visualmente (si existen)
            if (vLine) vLine.style.left = `${xPercent}%`;
            if (hLine) hLine.style.top = `${yPercent}%`;
            
            this._dispatchEvent('previewInteraction', { type: 'superellipseDrag', value: valueUpdate });
        }
        
        _dispatchEvent(eventName, detail) {
            const event = new CustomEvent(eventName, { detail, bubbles: true, cancelable: true });
            this.dom.wrapper.dispatchEvent(event);
        }
    }

    window.ContourTools.ContourPreviewManager = ContourPreviewManager;
})();