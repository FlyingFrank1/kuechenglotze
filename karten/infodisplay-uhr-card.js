// infodisplay-uhr-card – schlichte Uhr ohne Kartenrahmen fürs Infodisplay
(() => {
  class InfodisplayUhrCard extends HTMLElement {
    setConfig(c) { this.c = c || {}; }
    set hass(h) { this._start(); }
    connectedCallback() { this._start(); }
    disconnectedCallback() { clearInterval(this._t); this._t = null; }
    _start() {
      if (!this.shadowRoot) {
        this.attachShadow({ mode: 'open' });
        const g = (this.c && this.c.size) || '150px';
        this.shadowRoot.innerHTML = '<style>:host{display:block}div{font-size:' + g + ';font-weight:300;line-height:1;color:#fff;letter-spacing:2px;font-variant-numeric:tabular-nums;text-shadow:0 3px 8px rgba(0,0,0,.85),0 0 24px rgba(0,0,0,.5)}</style><div id="u"></div>';
      }
      if (this._t) return;
      const u = this.shadowRoot.getElementById('u');
      const tick = () => { u.textContent = new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }); };
      tick();
      this._t = setInterval(tick, 5000);
    }
    getCardSize() { return 2; }
  }
  if (!customElements.get('infodisplay-uhr-card')) customElements.define('infodisplay-uhr-card', InfodisplayUhrCard);
})();
