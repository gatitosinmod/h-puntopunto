/**
 * Hook de Sincronización entre Páginas
 *
 * Permite sincronizar datos entre pestañas/ventanas del mismo origen
 * usando BroadcastChannel API o localStorage como fallback.
 */
import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * Hook useSync
 *
 * @param {string} channelName - Nombre del canal de sincronización
 * @param {any} initialValue - Valor inicial
 * @returns {[any, Function, boolean]} [value, setValue, isConnected]
 */
export function useSync(channelName, initialValue = null) {
    const [value, setValue] = useState(initialValue);
    const [isConnected, setIsConnected] = useState(false);
    const channelRef = useRef(null);

    // Inicializar canal de comunicación
    useEffect(() => {
        // Intentar usar BroadcastChannel (más eficiente)
        if ('BroadcastChannel' in window) {
            channelRef.current = new BroadcastChannel(channelName);

            channelRef.current.onmessage = (event) => {
                console.log('[useSync] Mensaje recibido:', event.data);
                setValue(event.data.value);
            };

            setIsConnected(true);
            console.log('[useSync] Conectado via BroadcastChannel');
        } else {
            // Fallback a localStorage + storage event
            console.log('[useSync] Usando fallback localStorage');
            setIsConnected(true);
        }

        // Cargar valor inicial desde storage
        const stored = localStorage.getItem(`sync_${channelName}`);
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                setValue(parsed.value);
            } catch (e) {
                console.error('[useSync] Error parseando valor guardado');
            }
        }

        return () => {
            if (channelRef.current) {
                channelRef.current.close();
            }
        };
    }, [channelName]);

    // Escuchar cambios en localStorage (para fallback)
    useEffect(() => {
        const handleStorageChange = (event) => {
            if (event.key === `sync_${channelName}` && event.newValue) {
                try {
                    const parsed = JSON.parse(event.newValue);
                    setValue(parsed.value);
                } catch (e) {
                    console.error('[useSync] Error en storage event');
                }
            }
        };

        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, [channelName]);

    // Función para actualizar valor y sincronizar
    const syncValue = useCallback((newValue) => {
        const payload = {
            value: newValue,
            timestamp: Date.now(),
            source: window.location.href
        };

        // Actualizar estado local
        setValue(newValue);

        // Sincronizar via BroadcastChannel
        if (channelRef.current) {
            channelRef.current.postMessage(payload);
        }

        // También guardar en localStorage (persistencia + fallback)
        localStorage.setItem(`sync_${channelName}`, JSON.stringify(payload));

        console.log('[useSync] Valor sincronizado:', newValue);
    }, [channelName]);

    return [value, syncValue, isConnected];
}

/**
 * Hook para sincronizar "picks" de BattleCats específicamente
 */
export function useBattleCatsPick() {
    const [pick, setPick, isConnected] = useSync('battlecats_pick', null);

    const registerPick = useCallback((seedData) => {
        setPick({
            seed: seedData.seed,
            track: seedData.track,
            position: seedData.position,
            pickedAt: new Date().toISOString(),
            url: window.location.href
        });
    }, [setPick]);

    return { pick, registerPick, isConnected };
}

/**
 * Provider de sincronización para React Context
 */
export function createSyncContext(channelName) {
    const SyncContext = React.createContext(null);

    function SyncProvider({ children, initialValue }) {
        const syncState = useSync(channelName, initialValue);

        return (
            <SyncContext.Provider value={syncState}>
                {children}
            </SyncContext.Provider>
        );
    }

    function useSyncContext() {
        const context = React.useContext(SyncContext);
        if (!context) {
            throw new Error('useSyncContext must be used within SyncProvider');
        }
        return context;
    }

    return { SyncProvider, useSyncContext };
}

export default useSync;
