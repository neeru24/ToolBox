/* ToolBox core: tool registry, hash router, shared helpers. */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ToolBox = {
  tools: [],
  register(t) { this.tools.push(t); },
  toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(this._t); this._t = setTimeout(() => t.classList.remove('on'), 1400);
  },
  copy(text) {
    if (!text) return this.toast('Nothing to copy');
    navigator.clipboard.writeText(text).then(() => this.toast('Copied'), () => this.toast('Copy failed'));
  },
  start() {
    $('#nav').innerHTML = this.tools.map(t => `<a href="#${t.id}"><span class="ic">${esc(t.icon)}</span>${esc(t.name)}</a>`).join('');
    window.addEventListener('hashchange', () => this.route());
    this.route();
  },
  route() {
    const id = location.hash.slice(1) || this.tools[0].id;
    const t = this.tools.find(x => x.id === id) || this.tools[0];
    document.querySelectorAll('#nav a').forEach(a => a.toggleAttribute('aria-current', a.hash === '#' + t.id) || a.removeAttribute('aria-current'));
    document.querySelectorAll('#nav a').forEach(a => a.hash === '#' + t.id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    $('#title').textContent = t.name; $('#desc').textContent = t.desc; document.title = t.name + ' · ToolBox';
    const v = $('#view'); v.innerHTML = ''; t.render(v);
  }
};
