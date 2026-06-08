/**
 * Content Script - BattleCats Sync
 *
 * Se inyecta en la página de BattleCats y detecta cuando el usuario
 * hace un "pick" (selecciona un gato).
 */

console.log('[BattleCats Sync] Content script cargado');

// Escuchar clicks en links de pick
document.addEventListener('click', (event) => {
    const target = event.target.closest('a');
    if (!target) return;

    const href = target.href;

    // Detectar si es un link de pick (contiene seed o parámetros relevantes)
    if (href && (href.includes('seed=') || href.includes('pick'))) {
        console.log('[BattleCats Sync] Pick detectado:', href);

        // Extraer datos del URL
        const url = new URL(href);
        const seed = url.searchParams.get('seed');
        const track = url.searchParams.get('track');

        if (seed) {
            // Enviar al background script
            chrome.runtime.sendMessage({
                type: 'PICK_DETECTED',
                data: {
                    seed,
                    track,
                    url: href,
                    timestamp: Date.now()
                }
            });

            // También guardar en storage local para otras pestañas
            chrome.storage.local.set({
                lastPick: {
                    seed,
                    track,
                    url: href,
                    timestamp: Date.now()
                }
            });
        }
    }
});

// Observar cambios en el DOM (para páginas dinámicas)
const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
        if (mutation.type === 'childList') {
            // Buscar nuevos elementos que contengan información de seed
            const seedElements = document.querySelectorAll('[data-seed], .seed-info');
            seedElements.forEach(el => {
                const seed = el.dataset.seed || el.textContent;
                if (seed && seed.match(/^[0-9]+$/)) {
                    console.log('[BattleCats Sync] Seed encontrado en DOM:', seed);
                }
            });
        }
    }
});

// Iniciar observación
observer.observe(document.body, {
    childList: true,
    subtree: true
});

// Escuchar mensajes del background script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'GET_CURRENT_SEED') {
        // Intentar extraer seed de la página actual
        const urlParams = new URLSearchParams(window.location.search);
        const seed = urlParams.get('seed');

        sendResponse({ seed });
    }

    return true; // Mantener canal abierto para respuesta asíncrona
});

// Inyectar indicador visual de conexión
const indicator = document.createElement('div');
indicator.id = 'bc-sync-indicator';
indicator.innerHTML = '🔄 Sync Activo';
indicator.style.cssText = `
    position: fixed;
    bottom: 10px;
    right: 10px;
    background: #2ecc71;
    color: white;
    padding: 5px 10px;
    border-radius: 5px;
    font-size: 12px;
    z-index: 99999;
    opacity: 0.8;
`;
document.body.appendChild(indicator);

// Ocultar después de 3 segundos
setTimeout(() => {
    indicator.style.opacity = '0';
    setTimeout(() => indicator.remove(), 500);
}, 3000);
