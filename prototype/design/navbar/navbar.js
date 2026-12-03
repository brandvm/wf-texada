// Prototype only: embed mode, a slow drift of the photo so the glass shows,
// and a frame counter.
const q = new URLSearchParams(location.search);
const embed = q.has('embed');
document.documentElement.classList.toggle('is-embed', embed);
const meter = document.querySelector('[data-lab-meter]');
let frames = 0, slow = 0, last = performance.now(), start = last;
function tick(now) {
  frames++;
  if (now - last > 34) slow++;
  last = now;
  if (meter && now - start > 1000) {
    const glass = document.documentElement.dataset.glassReady;
    meter.textContent = `${Math.round((frames * 1000) / (now - start))} frames a second, ${slow} slow` + (glass ? `, glass ready in ${glass} ms` : '');
    frames = 0; slow = 0; start = now;
  }
  requestAnimationFrame(tick);
}
if (!embed) requestAnimationFrame(tick);

// In the style guide's frame nothing leaves the frame: links do not open, and
// Escape hands the mouse back to the guide when no menu is open.
if (embed) {
  document.addEventListener('click', (e) => { if (e.target.closest('a')) e.preventDefault(); }, true);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !document.querySelector('.nav-panel.is-open')) parent.postMessage('sg-live-stop', location.origin); });
}
