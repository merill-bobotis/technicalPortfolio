// Letters appear one at a time. Used by map.js and page.js as typeOut(container, steps).
// steps: a list of [element, milliseconds]. An element with class "k" appears whole; any other is typed by letter.
let finishTyping = () => {};

function typeOut(box, steps) {
  finishTyping();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let t = 120;
  const undo = [];
  const at = (e, ms) => { e.style.setProperty('--d', t + 'ms'); t += ms; };

  for (const [e, ms] of steps) {
    if (e.matches('.k')) { at(e, ms); continue; }
    const text = e.textContent, svg = e instanceof SVGElement;
    undo.push([e, text]);
    if (!svg) e.setAttribute('aria-label', text);
    e.replaceChildren(...[...text].map(ch => {
      const k = svg ? document.createElementNS('http://www.w3.org/2000/svg', 'tspan') : document.createElement('span');
      k.textContent = ch;
      k.setAttribute('class', 'k');
      k.setAttribute('aria-hidden', 'true');
      at(k, ms);
      return k;
    }));
  }
  box.classList.add('typing');

  // When done, put the plain text back
  const timer = setTimeout(() => finishTyping(), t + 60);
  finishTyping = () => {
    clearTimeout(timer);
    box.classList.remove('typing');
    for (const [e, text] of undo) { e.textContent = text; e.removeAttribute('aria-label'); }
    finishTyping = () => {};
  };
}

// Any click or key skips to the end
addEventListener('click', () => finishTyping());
addEventListener('keydown', () => finishTyping());
