// The whole screen for the dream: a button on the title and in the menus, and the L key while playing.
const Full = (() => {
  const d = document, el = d.documentElement, can = !!(d.fullscreenEnabled || d.webkitFullscreenEnabled), on = () => !!(d.fullscreenElement || d.webkitFullscreenElement);
  const show = () => { const o = on(); el.classList.toggle('isfull', o); for (const b of d.querySelectorAll('.full')) { b.lastElementChild.textContent = o ? 'Leave full screen' : 'Full screen'; b.setAttribute('aria-pressed', o); } if (!o) try { navigator.keyboard?.unlock?.(); } catch { /* not every browser has it */ } };
  async function flip() { if (!can) return; try { if (on()) await (d.exitFullscreen ? d.exitFullscreen() : d.webkitExitFullscreen()); else { await (el.requestFullscreen ? el.requestFullscreen({ navigationUI: 'hide' }) : el.webkitRequestFullscreen()); navigator.keyboard?.lock?.(['Escape']).catch(() => {}); /* Escape opens the menu and leaves the picture large; holding it leaves */ } } catch { /* the browser said no; the button stays for another try */ } }
  if (can) el.classList.add('canfull'); for (const n of ['fullscreenchange', 'webkitfullscreenchange']) d.addEventListener(n, show); show();
  for (const b of d.querySelectorAll('.full')) b.addEventListener('click', e => { e.stopPropagation(); b.blur(); flip(); });
  addEventListener('keydown', e => { if (e.code === 'KeyL' && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey && !/INPUT|TEXTAREA/.test(e.target?.tagName || '')) flip(); });
  return { flip, on, can };
})();
