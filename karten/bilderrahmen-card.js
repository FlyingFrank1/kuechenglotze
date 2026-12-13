// Bilderrahmen-Karte für die Küchenglotze – Galerie, Upload, Pausieren, Löschen – v4 (Einzelauswahl, Android-fest, Cartoon-Schalter)
(() => {
  const WEBHOOK = '/api/webhook/__KG_WEBHOOK_ID__';
  const ORDNER = {
    aktiv: 'media-source://media_source/local/bilderrahmen',
    pausiert: 'media-source://media_source/local/bilderrahmen_pause',
  };
  const MAX_KANTE = 2560;

  const CSS = `
    :host { display:block; }
    .wrap { padding: 16px 14px 28px; color: var(--primary-text-color); }
    h1 { font-size: 1.35rem; margin: 2px 0 2px; }
    .sub { opacity:.8; margin: 0 0 14px; font-size: .95rem; }
    .box { background: var(--ha-card-background, rgba(255,255,255,.08)); border:1px solid rgba(127,127,127,.25); border-radius: 18px; padding: 14px; margin-bottom: 16px; }
    .btn { display:block; width:100%; text-align:center; background:#ffb74d; color:#222; font-weight:700; font-size:1.1rem; padding:15px; border-radius:14px; border:none; cursor:pointer; box-sizing:border-box; }
    .btn[disabled] { opacity:.5; }
    .upwrap { position:relative; display:block; }
    .upwrap input[type=file] { position:absolute; inset:0; width:100%; height:100%; opacity:0; cursor:pointer; font-size:0; }
    .upwrap.aus input[type=file] { pointer-events:none; }
    .status.fehler { color:#ff8a80; }
    .detail { font-size:.8rem; opacity:.7; margin-top:4px; white-space:pre-wrap; }
    .bar { height: 10px; background: rgba(127,127,127,.25); border-radius: 5px; overflow:hidden; margin-top: 12px; display:none; }
    .bar > div { height:100%; width:0; background:#81c784; transition: width .2s; }
    .status { margin-top: 8px; min-height: 1.2em; font-size: .95rem; }
    .von { font-size:.85rem; opacity:.75; margin-top: 8px; text-align:center; }
    .tabs { display:flex; gap:8px; margin-bottom: 12px; }
    .tabs button { flex:1; padding:10px; border-radius: 12px; border:none; background: rgba(127,127,127,.18); color: var(--primary-text-color); font-weight:600; font-size:.95rem; cursor:pointer; }
    .tabs button.on { background: rgba(255,183,77,.35); }
    .grid { display:grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 16px; }
    .foto { position:relative; background:#fff; padding: 8px 8px 32px; border-radius: 3px; box-shadow: 0 6px 16px rgba(0,0,0,.4); transform: rotate(var(--rot)); }
    .foto.pausiert img { filter: grayscale(1) brightness(.75); }
    .foto img { display:block; width:100%; aspect-ratio: 1; object-fit: cover; background:#ddd; cursor:pointer; }
    .tesa { position:absolute; left:50%; bottom:6px; transform: translateX(-50%) rotate(-2deg); background: rgba(255,244,200,.9); color:#333; font-size:.76rem; font-family: "Comic Sans MS","Segoe Print",cursive; padding: 3px 10px; white-space:nowrap; max-width:92%; overflow:hidden; text-overflow:ellipsis; box-shadow: 0 1px 2px rgba(0,0,0,.25); }
    .akt { position:absolute; top:12px; right:12px; display:flex; flex-direction:column; gap:6px; }
    .akt button { width:38px; height:38px; border-radius:50%; border:none; background: rgba(0,0,0,.6); color:#fff; font-size:1.05rem; cursor:pointer; }
    .akt button.sicher { background:#e53935; width:auto; border-radius:19px; padding:0 10px; font-size:.8rem; font-weight:700; }
    .leer { opacity:.7; text-align:center; padding: 20px; grid-column: 1 / -1; }
    .gross { position:fixed; inset:0; background: rgba(0,0,0,.92); display:none; align-items:center; justify-content:center; z-index: 10; padding: 10px; }
    .gross img { max-width:100%; max-height:100%; object-fit: contain; }
    .schalter { display:flex; align-items:center; justify-content:space-between; gap:12px; cursor:pointer; font-size:1rem; }
    .schalter small { display:block; opacity:.7; font-size:.8rem; margin-top:2px; }
    .schalter input { width:22px; height:22px; flex:none; accent-color:#ffb74d; }
  `;

  class BilderrahmenCard extends HTMLElement {
    setConfig(config) { this.config = config || {}; }
    getCardSize() { return 12; }

    set hass(hass) {
      this._hass = hass;
      if (!this._init) { this._init = true; this._aufbauen(); this._laden(); }
      this._cartoonsZeigen();
    }

    _cartoonsZeigen() {
      const cb = this.$ && this.$('cartoons');
      const st = this._hass && this._hass.states['input_boolean.kuchenglotze_cartoons'];
      if (!cb) return;
      cb.parentElement.style.display = st ? '' : 'none';
      if (st) cb.checked = st.state === 'on';
    }

    _wer() {
      const n = (this._hass && this._hass.user && this._hass.user.name) || '';
      const vorname = n.trim().split(/\s+/)[0] || '';
      const ascii = vorname.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/Ä/g, 'Ae').replace(/Ö/g, 'Oe').replace(/Ü/g, 'Ue').replace(/ß/g, 'ss').replace(/[^A-Za-z]/g, '');
      return ascii.slice(0, 20);
    }

    _aufbauen() {
      this.attachShadow({ mode: 'open' });
      this.shadowRoot.innerHTML = `
        <style>${CSS}</style>
        <div class="wrap">
          <h1>🖼️ Bilderrahmen Küchenglotze</h1>
          <p class="sub" id="zaehler">Lade …</p>
          <div class="box">
            <label class="upwrap" id="upwrap"><div class="btn" id="up">📷 Foto hochladen</div></label>
            <div class="bar" id="bar"><div id="fill"></div></div>
            <div class="status" id="status"></div>
            <div class="detail" id="detail"></div>
            <div class="von" id="von"></div>
          </div>
          <label class="box schalter"><span>🃏 NICHTLUSTIG-Cartoons im Rahmen<small>12 neue jeden Morgen, von joscha.com</small></span><input type="checkbox" id="cartoons"></label>
          <div class="tabs">
            <button id="t_aktiv" class="on">Im Rahmen</button>
            <button id="t_pausiert">Pausiert</button>
          </div>
          <div class="grid" id="grid"></div>
        </div>
        <div class="gross" id="gross"><img id="grossimg" alt=""></div>`;
      const $ = id => this.shadowRoot.getElementById(id);
      this.$ = $;
      this._ansicht = 'aktiv';
      this._liste = [];
      $('von').textContent = this._wer() ? 'Wird gespeichert als „hochgeladen von ' + this._wer() + '“' : '';
      this._neuesInput();
      $('t_aktiv').onclick = () => this._zeige('aktiv');
      $('t_pausiert').onclick = () => this._zeige('pausiert');
      $('gross').onclick = () => { $('gross').style.display = 'none'; };
      $('cartoons').onchange = (e) => {
        this._hass.callService('input_boolean', e.target.checked ? 'turn_on' : 'turn_off', { entity_id: 'input_boolean.kuchenglotze_cartoons' });
      };
      this._cartoonsZeigen();
    }

    // Android-WebViews (Companion-App) liefern bei "multiple" oft gar nichts zurück
    // und feuern nach dem ersten Upload kein change mehr -> Einzelauswahl, Feld jedes Mal neu anlegen.
    _neuesInput() {
      const alt = this.$('files');
      if (alt) alt.remove();
      const inp = document.createElement('input');
      inp.type = 'file';
      inp.id = 'files';
      inp.accept = 'image/*';
      const gewaehlt = (e) => {
        const fl = Array.from((e.target && e.target.files) || []);
        if (!fl.length || this._laeuft) return;
        this._hochladen(fl).catch(err => this._fehler('Unerwarteter Fehler', err));
      };
      inp.addEventListener('change', gewaehlt);
      inp.addEventListener('input', gewaehlt);
      this.$('upwrap').appendChild(inp);
    }

    async _ordner(status) {
      try {
        const r = await this._hass.callWS({ type: 'media_source/browse_media', media_content_id: ORDNER[status] });
        return (r.children || []).filter(c => c.media_class === 'image' && !/^cartoon_/.test(c.title)).map(c => ({ datei: c.title, id: c.media_content_id, status }));
      } catch (e) { return []; }
    }

    _meta(datei) {
      const m = datei.match(/^(\d{4})(\d{2})(\d{2})\d{6}_[a-z0-9]{4}_(?:von-([A-Za-z]+)__)?/);
      return m ? { datum: m[3] + '.' + m[2] + '.' + m[1], von: m[4] || '' } : { datum: '', von: '' };
    }

    async _laden() {
      const [a, p] = await Promise.all([this._ordner('aktiv'), this._ordner('pausiert')]);
      this._liste = a.concat(p).sort((x, y) => y.datei.localeCompare(x.datei));
      const na = a.length, np = p.length;
      this.$('zaehler').textContent = na + (na === 1 ? ' Foto' : ' Fotos') + ' im Rahmen' + (np ? ' · ' + np + ' pausiert' : '');
      this._rendern();
    }

    _zeige(v) {
      this._ansicht = v;
      this.$('t_aktiv').className = v === 'aktiv' ? 'on' : '';
      this.$('t_pausiert').className = v === 'pausiert' ? 'on' : '';
      this._rendern();
    }

    async _url(f) {
      try {
        const r = await this._hass.callWS({ type: 'media_source/resolve_media', media_content_id: f.id, expires: 3600 });
        return this._hass.hassUrl ? this._hass.hassUrl(r.url) : r.url;
      } catch (e) { return ''; }
    }

    _rendern() {
      const grid = this.$('grid');
      grid.innerHTML = '';
      const fotos = this._liste.filter(f => f.status === this._ansicht);
      if (!fotos.length) {
        grid.innerHTML = '<div class="leer">' + (this._ansicht === 'aktiv' ? 'Noch keine Fotos im Rahmen.' : 'Keine pausierten Fotos.') + '</div>';
        return;
      }
      fotos.forEach((f, i) => {
        const meta = this._meta(f.datei);
        const d = document.createElement('div');
        d.className = 'foto' + (f.status === 'pausiert' ? ' pausiert' : '');
        d.style.setProperty('--rot', ((i % 5) - 2) * 0.8 + 'deg');
        const img = document.createElement('img');
        img.loading = 'lazy';
        this._url(f).then(u => { img.src = u; });
        img.onclick = () => { this.$('grossimg').src = img.src; this.$('gross').style.display = 'flex'; };
        d.appendChild(img);
        const t = document.createElement('div');
        t.className = 'tesa';
        t.textContent = (meta.von ? 'hochgeladen von ' + meta.von : 'hochgeladen') + (meta.datum ? ' · ' + meta.datum : '');
        d.appendChild(t);
        const ak = document.createElement('div');
        ak.className = 'akt';
        const p = document.createElement('button');
        p.textContent = f.status === 'aktiv' ? '⏸' : '▶';
        p.title = f.status === 'aktiv' ? 'Pausieren' : 'Wieder zeigen';
        p.onclick = (e) => { e.stopPropagation(); this._aktion(f.status === 'aktiv' ? 'pausieren' : 'aktivieren', f); };
        const l = document.createElement('button');
        l.textContent = '🗑';
        l.title = 'Löschen';
        l.onclick = (e) => {
          e.stopPropagation();
          if (l.classList.contains('sicher')) { this._aktion('loeschen', f); return; }
          l.classList.add('sicher'); l.textContent = 'Löschen?';
          setTimeout(() => { l.classList.remove('sicher'); l.textContent = '🗑'; }, 4000);
        };
        ak.appendChild(p); ak.appendChild(l);
        d.appendChild(ak);
        grid.appendChild(d);
      });
    }

    _senden(daten, fortschritt) {
      return new Promise((ok, fehler) => {
        const x = new XMLHttpRequest();
        x.open('POST', WEBHOOK);
        x.setRequestHeader('Content-Type', 'application/json');
        x.timeout = 120000;
        if (fortschritt && x.upload) x.upload.onprogress = (e) => { if (e.lengthComputable) fortschritt(e.loaded / e.total); };
        x.onload = () => (x.status >= 200 && x.status < 300) ? ok(x.status) : fehler(new Error('Server antwortet mit Status ' + x.status));
        x.onerror = () => fehler(new Error('Keine Verbindung zu Home Assistant'));
        x.ontimeout = () => fehler(new Error('Zeitüberschreitung beim Senden (über 2 Minuten)'));
        x.send(JSON.stringify(daten));
      });
    }

    _fehler(was, err) {
      const st = this.$('status');
      st.className = 'status fehler';
      st.textContent = '⚠️ ' + was;
      this.$('detail').textContent = (err && (err.message || String(err))) || '';
      this._ende();
    }

    _ende() {
      this._laeuft = false;
      this._neuesInput();
      this.$('upwrap').classList.remove('aus');
      this.$('up').removeAttribute('disabled');
    }

    async _aktion(was, f) {
      try { await this._senden({ aktion: was, datei: f.datei, status: f.status }); }
      catch (e) { this._fehler('Aktion „' + was + '“ fehlgeschlagen', e); }
      setTimeout(() => this._laden(), 1500);
    }

    async _verkleinern(file) {
      let bild;
      try { bild = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
      catch (e) {
        bild = await new Promise((ok, fehler) => {
          const i = new Image();
          i.onload = () => ok(i);
          i.onerror = () => fehler(new Error('Bildformat kann auf diesem Gerät nicht gelesen werden (' + (file.type || 'unbekannt') + ')'));
          i.src = URL.createObjectURL(file);
        });
      }
      const w = bild.width, h = bild.height;
      const f = Math.min(1, MAX_KANTE / Math.max(w, h));
      const c = document.createElement('canvas');
      c.width = Math.round(w * f); c.height = Math.round(h * f);
      c.getContext('2d').drawImage(bild, 0, 0, c.width, c.height);
      const daten = c.toDataURL('image/jpeg', 0.85);
      if (!daten || daten.length < 100) throw new Error('Verkleinern fehlgeschlagen (zu wenig Speicher?)');
      return daten.split(',')[1];
    }

    async _hochladen(files) {
      if (!files.length) return;
      this._laeuft = true;
      const bar = this.$('bar'), fill = this.$('fill'), st = this.$('status'), det = this.$('detail');
      this.$('upwrap').classList.add('aus'); this.$('up').setAttribute('disabled', '');
      st.className = 'status'; det.textContent = '';
      bar.style.display = 'block'; fill.style.width = '0';
      const n = files.length;
      st.textContent = '📥 ' + n + (n === 1 ? ' Foto' : ' Fotos') + ' ausgewählt …';
      let ok = 0; const fehler = [];
      const setze = (i, anteil) => { fill.style.width = Math.round(((i + anteil) / n) * 100) + '%'; };
      for (let i = 0; i < n; i++) {
        const f = files[i];
        const nr = 'Foto ' + (i + 1) + '/' + n;
        try {
          st.textContent = '🪄 ' + nr + ' wird verkleinert …';
          setze(i, 0.05);
          const b64 = await this._verkleinern(f);
          const mb = (b64.length * 0.75 / 1048576).toFixed(1);
          st.textContent = '📤 ' + nr + ' wird gesendet (' + mb + ' MB) … 0 %';
          await this._senden({ aktion: 'upload', von: this._wer(), name: f.name, daten: b64 }, (a) => {
            st.textContent = '📤 ' + nr + ' wird gesendet (' + mb + ' MB) … ' + Math.round(a * 100) + ' %';
            setze(i, 0.1 + a * 0.9);
          });
          ok++;
        } catch (e) {
          fehler.push(f.name + ': ' + ((e && e.message) || e));
        }
        setze(i, 1);
      }
      st.className = 'status' + (fehler.length ? ' fehler' : '');
      st.textContent = (ok ? '✅ ' + ok + (ok === 1 ? ' Foto' : ' Fotos') + ' hochgeladen' : '') + (fehler.length ? (ok ? ' · ' : '') + '⚠️ ' + fehler.length + ' fehlgeschlagen' : '');
      det.textContent = fehler.join('\n');
      this._ende();
      this._zeige('aktiv');
      setTimeout(() => this._laden(), 2000);
    }
  }

  if (!customElements.get('bilderrahmen-card')) customElements.define('bilderrahmen-card', BilderrahmenCard);
  window.customCards = window.customCards || [];
  window.customCards.push({ type: 'bilderrahmen-card', name: 'Bilderrahmen', description: 'Fotos für den Bilderrahmen der Küchenglotze verwalten' });
})();
