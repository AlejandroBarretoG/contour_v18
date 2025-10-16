// tools/contour_css_generator.js
(function() {
    'use strict';
    window.ContourTools = window.ContourTools || {};

    const getRgbaString = (color) => `rgba(${color.r}, ${color.g}, ${color.b}, ${color.a})`;

    function generateContourStyle(state) {
        const { shapeType, rX, rY, backgroundColor, superellipseValue, simpleBorderRadius } = state;

        let style = {
            'background-color': getRgbaString(backgroundColor),
            // 'border-width', 'border-style', 'border-color' eliminados
            // 'box-shadow' eliminado
            'border-radius': '0',
            'clip-path': 'none',
            'corner-shape': 'initial'
        };

        if (shapeType === 'rounded') {
            const radiusX = `${rX[0]}% ${rX[1]}% ${rX[2]}% ${rX[3]}%`;
            const radiusY = `${rY[0]}% ${rY[1]}% ${rY[2]}% ${rY[3]}%`;
            style['border-radius'] = `${radiusX} / ${radiusY}`;
        }
        else if (shapeType === 'radius-contour') {
            style['border-radius'] = `${rX[0]}% ${rX[1]}% ${rX[2]}% ${rX[3]}%`;
        }
        else if (shapeType === 'superellipse') {
            style['corner-shape'] = `superellipse(${superellipseValue})`;
            style['border-radius'] = `${simpleBorderRadius}px`;
        }

        // Lógica de box-shadow eliminada

        return style;
    }

    window.ContourTools.generateContourStyle = generateContourStyle;
})();