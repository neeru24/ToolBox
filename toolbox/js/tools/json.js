ToolBox.register({ id: 'json', name: 'JSON Formatter', icon: '{ }', desc: 'Format, minify and validate JSON.',
render(el) {
  el.innerHTML = `<div class="split"><div class="col"><label for="i">Input</label><textarea id="i" spellcheck="false" placeholder='{"paste":"your JSON here"}'></textarea></div>
  <div class="col"><label for="o">Result</label><textarea id="o" readonly spellcheck="false"></textarea></div></div>
  <div class="bar" style="margin-top:14px"><button class="pri" id="f">Format</button><button id="m">Minify</button><button id="c">Copy result</button>
  <select id="n" style="width:auto" aria-label="Indent"><option value="2">2 spaces</option><option value="4">4 spaces</option><option value="\t">Tab</option></select><span class="status" id="s"></span></div>`;
  const i = $('#i', el), o = $('#o', el), s = $('#s', el);
  const run = min => { s.className = 'status';
    if (!i.value.trim()) { s.textContent = 'Paste some JSON to start.'; return; }
    try { const v = JSON.parse(i.value); const n = $('#n', el).value;
      o.value = min ? JSON.stringify(v) : JSON.stringify(v, null, n === '\t' ? '\t' : +n); s.textContent = 'Valid JSON'; s.classList.add('ok');
    } catch (e) { o.value = ''; s.textContent = e.message; s.classList.add('bad'); } };
  $('#f', el).onclick = () => run(false); $('#m', el).onclick = () => run(true); $('#c', el).onclick = () => ToolBox.copy(o.value);
}});
