/*!
 * <cart-box-icon> — animated cardboard-box cart icon (vanilla Web Component, no dependencies)
 *
 * States: 0 = empty ghost box, 1–5 = box stack grows (each new box drops in),
 *         6+ = stack stays at 5 boxes, badge keeps counting and the icon pulses.
 *
 * Usage:
 *   <script src="cart-box-icon.js" defer></script>
 *   <cart-box-icon count="0"></cart-box-icon>
 *
 *   const cart = document.querySelector('cart-box-icon');
 *   cart.count = 3;        // set directly
 *   cart.increment();      // +1 (drop-in animation)
 *   cart.decrement();      // -1
 *   cart.reset();          // back to 0
 *   cart.bump();           // pulse without changing count
 *   cart.addEventListener('cart-count-change', e => console.log(e.detail)); // {count, previous}
 *
 * Styling (CSS custom properties on the element or any ancestor):
 *   --cart-size        icon width            (default 64px)
 *   --cart-badge-bg    badge background      (default #E5484D)
 *   --cart-badge-fg    badge text            (default #fff)
 *   --cart-badge-ring  ring around the badge (default #fff; match your header bg)
 *
 * Respects prefers-reduced-motion.
 */
(() => {
  if (typeof customElements === 'undefined' || customElements.get('cart-box-icon')) return;

  // [x, y, scaleX, scaleY] in a 200 x 180 viewBox. Slot DOM order = paint order (back to front).
  const SLOT_ORDER = ['T', 'M', 'BL', 'BR', 'P'];
  const S = 0.58;
  const LAYOUTS = {
    1: { BL: [59, 44, 0.82, 0.82] },
    2: { BL: [42, 62, S, S], BR: [100, 62, S, S] },
    3: { BL: [42, 90, S, S], BR: [100, 90, S, S], P: [71, 54, S, S] },
    4: { BL: [34, 98, S, S], BR: [92, 98, S, S], P: [63, 62, S, S], T: [116, 36, 1, 1] },
    5: {
      BL: [30, 110, S, S], BR: [88, 110, S, S], M: [55, 64, 0.66, 0.66],
      P: [63, 40, 0.5, 0.5], T: [124, 56, 1, 1],
    },
  };
  const GHOST = LAYOUTS[1].BL;
  const tf = (l, dy = 0) => `translate(${l[0]}px, ${l[1] + dy}px) scale(${l[2]}, ${l[3]})`;

  const template = document.createElement('template');
  template.innerHTML = `
<style>
  :host { display: inline-block; position: relative; width: var(--cart-size, 64px);
          aspect-ratio: 200 / 180; line-height: 0; vertical-align: middle; }
  .wrap { width: 100%; height: 100%; transform-origin: 50% 85%; }
  svg { width: 100%; height: 100%; overflow: visible; display: block; }
  .slot { transform-origin: 0 0; opacity: 0;
          transition: transform .55s cubic-bezier(.34, 1.3, .64, 1), opacity .25s ease; }
  .ghost { transform-origin: 0 0; opacity: .22; filter: grayscale(1); transition: opacity .3s ease; }
  .badge { position: absolute; top: -2%; right: -8%; box-sizing: border-box;
           min-width: 1.6em; height: 1.6em; padding: 0 .4em; border-radius: 999px;
           background: var(--cart-badge-bg, #E5484D); color: var(--cart-badge-fg, #fff);
           box-shadow: 0 0 0 .12em var(--cart-badge-ring, #fff);
           font: 700 max(11px, calc(var(--cart-size, 64px) * .2)) / 1.6em system-ui, -apple-system, 'Segoe UI', sans-serif;
           text-align: center; font-variant-numeric: tabular-nums;
           transform: scale(0); transition: transform .25s cubic-bezier(.34, 1.56, .64, 1); }
  .badge.on { transform: scale(1); }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  @media (prefers-reduced-motion: reduce) {
    .slot, .ghost, .badge { transition: none; }
  }
</style>
<div class="wrap" role="img" aria-label="Cart, empty">
  <svg viewBox="0 0 200 180" aria-hidden="true">
    <defs>
      <g id="box" stroke-linejoin="round" stroke-linecap="round">
        <path d="M0 26 L50 52 L50 108 L0 82 Z" fill="#C48A52" stroke="#6B3F1D" stroke-width="5"/>
        <path d="M50 52 L100 26 L100 82 L50 108 Z" fill="#A8723D" stroke="#6B3F1D" stroke-width="5"/>
        <path d="M50 0 L100 26 L50 52 L0 26 Z" fill="#DDA66F" stroke="#6B3F1D" stroke-width="5"/>
        <!-- cross tape on top -->
        <path d="M19 35.9 L31 42.1 L81 16.1 L69 9.9 Z" fill="#C79660"/>
        <path d="M19 16.1 L69 42.1 L81 35.9 L31 9.9 Z" fill="#C79660"/>
        <!-- tape tabs hanging over the front edges -->
        <path d="M19 35.9 L31 42.1 L31 56 L25 52 L19 50 Z" fill="#B98150" stroke="#8A5A2B" stroke-width="1.5"/>
        <path d="M69 42.1 L81 35.9 L81 50 L75 52 L69 56 Z" fill="#9C6733" stroke="#6B3F1D" stroke-width="1.5"/>
        <!-- shipping label -->
        <path d="M62 69.8 L84 58.3 L84 70.3 L62 81.8 Z" fill="#F6E3C8" stroke="#8A5A2B" stroke-width="1.5"/>
        <path d="M66 73.5 L80 66.3 M66 77.5 L76 72.3" stroke="#B8865A" stroke-width="1.8" fill="none"/>
      </g>
      <g id="tall" stroke-linejoin="round" stroke-linecap="round">
        <path d="M0 13.5 L26 27 L26 107 L0 93.5 Z" fill="#C48A52" stroke="#6B3F1D" stroke-width="3.2"/>
        <path d="M26 27 L52 13.5 L52 93.5 L26 107 Z" fill="#A8723D" stroke="#6B3F1D" stroke-width="3.2"/>
        <path d="M26 0 L52 13.5 L26 27 L0 13.5 Z" fill="#DDA66F" stroke="#6B3F1D" stroke-width="3.2"/>
        <path d="M9.9 18.6 L16.1 21.9 L42.1 8.4 L35.9 5.1 Z" fill="#C79660"/>
        <path d="M9.9 18.6 L16.1 21.9 L16.1 35 L13 32.5 L9.9 31 Z" fill="#B98150" stroke="#8A5A2B" stroke-width="1"/>
        <path d="M31 47.4 L45 40.1 L45 50.1 L31 57.4 Z" fill="#F6E3C8" stroke="#8A5A2B" stroke-width="1"/>
        <path d="M33.5 51 L42.5 46.3 M33.5 54 L39.5 50.9" stroke="#B8865A" stroke-width="1.2" fill="none"/>
      </g>
    </defs>
    <g class="ghost"><use href="#box"/></g>
    ${SLOT_ORDER.map((n) => `<g class="slot" data-slot="${n}"><use href="#${n === 'T' ? 'tall' : 'box'}"/></g>`).join('')}
  </svg>
</div>
<span class="badge" aria-hidden="true"></span>
<span class="sr" aria-live="polite"></span>`;

  const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  class CartBoxIcon extends HTMLElement {
    static get observedAttributes() { return ['count']; }

    constructor() {
      super();
      this.attachShadow({ mode: 'open' }).appendChild(template.content.cloneNode(true));
      const r = this.shadowRoot;
      this._wrap = r.querySelector('.wrap');
      this._badge = r.querySelector('.badge');
      this._live = r.querySelector('[aria-live]');
      this._ghost = r.querySelector('.ghost');
      this._slots = {};
      SLOT_ORDER.forEach((n) => { this._slots[n] = r.querySelector(`[data-slot="${n}"]`); });
      this._ghost.style.transform = tf(GHOST);
      this._visible = new Set();
      this._count = 0;
      this._ready = false;
    }

    connectedCallback() {
      this._count = this._parse(this.getAttribute('count'));
      this._render(false, 0);
      this._ready = true;
    }

    attributeChangedCallback(name, oldV, newV) {
      if (name !== 'count' || !this._ready) return;
      const prev = this._count;
      const next = this._parse(newV);
      if (next === prev) return;
      this._count = next;
      this._render(true, prev);
      this.dispatchEvent(new CustomEvent('cart-count-change', {
        detail: { count: next, previous: prev }, bubbles: true, composed: true,
      }));
    }

    get count() { return this._count; }
    set count(v) { this.setAttribute('count', String(this._parse(v))); }
    increment(by = 1) { this.count = this._count + by; }
    decrement(by = 1) { this.count = this._count - by; }
    reset() { this.count = 0; }
    bump() { this._pulse(); }

    _parse(v) {
      const n = Math.floor(Number(v));
      return Number.isFinite(n) && n > 0 ? n : 0;
    }

    _render(animate, prev) {
      const n = this._count;
      const layout = LAYOUTS[Math.min(n, 5)] || {};
      const canAnimate = animate && !reduced();

      this._ghost.style.opacity = n === 0 ? '' : '0';

      SLOT_ORDER.forEach((name) => {
        const g = this._slots[name];
        const l = layout[name];
        if (!l) {
          g.style.opacity = '0';
          this._visible.delete(name);
          return;
        }
        if (!this._visible.has(name)) {
          // Newly appearing box: place it without a transition, then drop it in.
          g.style.transition = 'none';
          g.style.transform = tf(l);
          g.style.opacity = '1';
          void g.getBoundingClientRect();
          g.style.transition = '';
          if (canAnimate) {
            g.animate(
              [
                { transform: tf(l, -70), opacity: 0 },
                { transform: tf(l), opacity: 1, offset: 0.7 },
                { transform: tf(l), opacity: 1 },
              ],
              { duration: 560, easing: 'cubic-bezier(.34, 1.45, .64, 1)' }
            );
          }
          this._visible.add(name);
        } else {
          g.style.transform = tf(l); // existing boxes glide to their new spot (CSS transition)
          g.style.opacity = '1';
        }
      });

      // Badge
      const label = n > 99 ? '99+' : String(n);
      this._badge.textContent = label;
      this._badge.classList.toggle('on', n > 0);
      if (canAnimate && n > 0) {
        this._badge.animate(
          [{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }],
          { duration: 300, easing: 'ease-out' }
        );
      }

      // 6+ : stack is full, so pulse the whole icon on every increase
      if (canAnimate && n > 5 && n > prev) this._pulse();

      const text = n === 0 ? 'Cart, empty' : `Cart, ${n} ${n === 1 ? 'item' : 'items'}`;
      this._wrap.setAttribute('aria-label', text);
      if (animate) this._live.textContent = text;
    }

    _pulse() {
      if (reduced()) return;
      this._wrap.animate(
        [
          { transform: 'scale(1)' },
          { transform: 'scale(1.14)', offset: 0.35 },
          { transform: 'scale(0.97)', offset: 0.65 },
          { transform: 'scale(1)' },
        ],
        { duration: 420, easing: 'ease-out' }
      );
    }
  }

  customElements.define('cart-box-icon', CartBoxIcon);
})();
