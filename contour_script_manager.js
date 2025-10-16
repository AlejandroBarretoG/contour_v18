// contour_script_manager.js
(function() {
    'use strict';
    
    // Lista de todos los módulos que necesita la aplicación Contour Designer.
    // El orden es CRÍTICO debido a las dependencias.
    const scripts = [
        // Utilidades base (Reutilizadas de Gradiant v75)
        'color_utils.js', 
        
        // Módulos de la UI y Generación de CSS
        'color_picker.js', // Reutilizado de Gradiant
        'contour_css_generator.js', // CRÍTICO: Genera border-radius y clip-path
        
        // Módulos de Gestión de Estado y UI (Nuevas clases)
        'radius_settings_manager.js', // Gestiona los 8 inputs de radio elíptico
        'design_list_manager.js', // Gestión de la lista de diseños (Antes shadow_list_manager.js)
        'contour_settings_manager.js', // Controles generales (tipo de forma, borde)
        'contour_preview_manager.js', // Gestión de la interacción en el preview (arrastre de esquinas)
        
        // Lógica Principal
        'contour_app.js' // Debe ser el último para inicializar la aplicación.
    ];

    // Esta lógica calcula la ruta a la carpeta 'tools' correctamente.
    const base_path = document.currentScript.src.substring(0, document.currentScript.src.lastIndexOf("/") + 1) + 'tools/';
    
    let scriptsLoaded = 0;

    const onScriptLoad = () => {
        scriptsLoaded++;
        // Cuando todos los scripts se han cargado, se dispara el evento 'modulesLoaded'.
        if (scriptsLoaded === scripts.length) {
            document.dispatchEvent(new CustomEvent('modulesLoaded'));
        }
    };

    // Recorre la lista y crea una etiqueta <script> para cada archivo.
    scripts.forEach(script_name => {
        const script = document.createElement('script');
        script.src = base_path + script_name;
        script.onload = onScriptLoad;
        script.onerror = () => console.error(`Error al cargar el script: ${script_name}`);
        document.head.appendChild(script);
    });
})();