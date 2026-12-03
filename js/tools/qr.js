ToolBox.register({ id: 'qr', name: 'QR Generator', icon: 'QR', desc: 'Turn text or a link into a QR code you can download.',
render(el) {
  el.innerHTML = `<div class="split"><div class="col card"><label for="t">Text or URL</label><textarea id="t" style="min-height:120px" placeholder="https://example.com">https://example.com</textarea>
  <div class="row"><label>Size <select id="z" style="width:auto"><option>256</option><option selected>384</option><option>512</option></select></label>
  <label>Ink <input type="color" id="fg" value="#0f1a2b"></label><label>Paper <input type="color" id="bg" value="#ffffff"></label>
  <label>Error correction <select id="l" style="width:auto"><option>L</option><option selected>M</option><option>Q</option><option>H</option></select></label></div>
  <div class="bar"><button class="pri" id="d">Download PNG</button></div><div class="status" id="s"></div></div>
  <div class="qrbox"><canvas id="c" width="384" height="384"></canvas></div></div>`;
  const c = $('#c', el), s = $('#s', el);
  qrcode.stringToBytes = x => Array.from(new TextEncoder().encode(x));
  const draw = () => { const txt = $('#t', el).value, sz = +$('#z', el).value; s.textContent = ''; s.className = 'status';
    c.width = c.height = sz; const g = c.getContext('2d'); g.fillStyle = $('#bg', el).value; g.fillRect(0, 0, sz, sz);
    if (!txt) { s.textContent = 'Type something to generate a code.'; return; }
    try { const q = qrcode(0, $('#l', el).value); q.addData(txt); q.make(); const n = q.getModuleCount(), m = 2, k = sz / (n + m * 2);
      g.fillStyle = $('#fg', el).value; for (let r = 0; r < n; r++) for (let x = 0; x < n; x++) if (q.isDark(r, x)) g.fillRect(Math.floor((x + m) * k), Math.floor((r + m) * k), Math.ceil(k), Math.ceil(k));
    } catch (e) { s.textContent = 'Too much text for this error-correction level. Shorten it or choose L.'; s.classList.add('bad'); } };
  el.querySelectorAll('textarea,select,input').forEach(x => x.oninput = draw);
  $('#d', el).onclick = () => { const a = document.createElement('a'); a.download = 'qr.png'; a.href = c.toDataURL(); a.click(); };
  draw();
}});
