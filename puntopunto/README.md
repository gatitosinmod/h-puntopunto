# 🔄 Sincronizador Web - BattleCats

Sistema para sincronizar datos entre páginas web en tiempo real.

## Características

- ✅ Sincronización instantánea entre pestañas
- ✅ Extensión de navegador para detectar picks
- ✅ BroadcastChannel API (rápido)
- ✅ Fallback a localStorage (compatibilidad)
- ✅ Sin servidor requerido

## Componentes

1. **browser-extension/**: Extensión Chrome para detectar picks
2. **web-app/**: Página que recibe y muestra picks
3. **sync-server/**: (Opcional) Servidor WebSocket para sincronización entre dispositivos

## Uso

### Solo Frontend (mismo navegador)

```javascript
import { useSync } from './sync/useSync';

function MyComponent() {
    const [data, setData, isConnected] = useSync('my-channel');

    // En Página A:
    setData({ pick: 'Gato Ninja' });

    // En Página B: data se actualiza automáticamente
}
```

### Con Extensión

1. Instalar extensión en Chrome
2. Navegar a bc.godfat.org
3. Hacer un pick
4. La otra página recibe el pick instantáneamente

## Tecnologías

- BroadcastChannel API
- Chrome Extensions (Manifest V3)
- localStorage (fallback)
- React hooks
