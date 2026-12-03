(() => {
  'use strict';
  const arcade = document.querySelector('#arcade');
  const card = document.querySelector('#game-card');
  const status = document.querySelector('#game-status');
  const start = document.querySelector('#game-start');
  const actions = document.querySelector('#game-actions');
  let frame;

  if (location.protocol === 'file:') {
    start.disabled = true;
    status.textContent = 'Abre la página desde GitHub Pages o un servidor HTTP para cargar el juego.';
    return;
  }
  start.addEventListener('click', () => {
    if (frame) return;
    frame = document.createElement('iframe');
    frame.src = 'juego/';
    frame.title = 'Ruta Burger Deluxe · juego de Unity';
    frame.allow = 'autoplay; fullscreen';
    frame.allowFullscreen = true;
    frame.addEventListener('load', () => frame?.focus(), { once: true });
    card.hidden = true;
    arcade.append(frame);
    actions.hidden = false;
    status.textContent = 'Haz clic dentro del juego para usar el teclado.';
  });
  document.querySelector('#game-unload').addEventListener('click', async () => {
    if (document.fullscreenElement === arcade) await document.exitFullscreen().catch(() => {});
    frame?.remove();
    frame = undefined;
    actions.hidden = true;
    card.hidden = false;
    status.textContent = '';
    start.focus();
  });
  document.querySelector('#game-fullscreen').addEventListener('click', async () => {
    try {
      await arcade.requestFullscreen();
      frame?.focus();
    } catch {
      status.textContent = 'Si tu navegador bloquea la pantalla completa, abre el juego en otra pestaña.';
    }
  });
})();
