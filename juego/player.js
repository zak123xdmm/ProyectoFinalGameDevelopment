(() => {
  'use strict';
  const canvas = document.getElementById('unity-canvas');
  const progress = document.getElementById('progress');
  const status = document.getElementById('status');
  const overlay = document.getElementById('overlay');
  const loader = document.createElement('script');

  function fail(message) {
    status.textContent = message;
    progress.hidden = true;
    document.getElementById('retry').hidden = false;
  }
  if (location.protocol === 'file:') {
    fail('Abre esta página desde un servidor web o GitHub Pages para jugar.');
    return;
  }
  async function readAsset(entry, onPart) {
    const parts = await Promise.all(entry.parts.map(async (name) => {
      const response = await fetch('Build/' + name);
      if (!response.ok) throw new Error('No se pudo cargar ' + name);
      const part = await response.blob();
      onPart(part.size);
      return part;
    }));
    const packed = new Blob(parts);
    if (packed.size !== entry.bytes) throw new Error('El paquete de Unity está incompleto.');
    const stream = packed.stream().pipeThrough(new DecompressionStream('gzip'));
    const data = await new Response(stream, { headers: { 'Content-Type': entry.type } }).blob();
    return URL.createObjectURL(data);
  }

  loader.src = 'Build/SitioWeb.loader.js';
  loader.onerror = () => fail('No se pudo descargar el cargador del juego.');
  loader.onload = async () => {
    const resources = [];
    try {
      if (typeof DecompressionStream !== 'function') {
        fail('Actualiza tu navegador para descargar y abrir el juego.');
        return;
      }
      const manifest = await fetch('Build/assets.json', { cache: 'no-cache' });
      if (!manifest.ok) throw new Error('Falta el manifiesto del juego.');
      const { data, code } = await manifest.json();
      const totalBytes = data.bytes + code.bytes;
      let loadedBytes = 0;
      const onPart = (length) => {
        loadedBytes += length;
        progress.value = 0.75 * loadedBytes / totalBytes;
        status.textContent = 'Descargando Ruta Burger… ' + Math.round(100 * loadedBytes / totalBytes) + '%';
      };
      const packed = await Promise.allSettled([readAsset(data, onPart), readAsset(code, onPart)]);
      for (const part of packed) {
        if (part.status === 'fulfilled') resources.push(part.value);
      }
      if (resources.length !== 2) throw new Error('No se completó la descarga de Unity.');
      const [dataUrl, codeUrl] = resources;
      await createUnityInstance(canvas, {
        dataUrl,
        frameworkUrl: 'Build/SitioWeb.framework.js',
        codeUrl,
        cacheControl: () => 'no-store',
        streamingAssetsUrl: 'StreamingAssets',
        companyName: 'Ruta Burger',
        productName: 'Ruta Burger',
        productVersion: 'Deluxe',
        devicePixelRatio: Math.min(window.devicePixelRatio || 1, 1.5),
        errorHandler: (message) => {
          console.error(message);
          overlay.hidden = false;
          fail('El juego se detuvo. Puedes volver a cargarlo.');
          return true;
        },
        showBanner: (message, type) => {
          if (type === 'error') console.error(message);
        }
      }, (value) => {
        progress.value = .75 + .25 * value;
        status.textContent = 'Iniciando Ruta Burger…';
      });
      canvas.dataset.ready = 'true';
      overlay.hidden = true;
      canvas.focus();
    } catch (error) {
      console.error(error);
      fail('No se pudo iniciar Ruta Burger. Comprueba tu conexión y que WebGL esté habilitado.');
    } finally {
      resources.forEach((url) => URL.revokeObjectURL(url));
    }
  };
  document.head.append(loader);
})();
