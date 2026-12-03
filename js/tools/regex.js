ToolBox.register({ id: 'regex', name: 'Regex Tester', icon: '.*', desc: 'Test a pattern against text and inspect every match and group.',
render(el) {
  el.innerHTML = `<div class="row" style="margin-bottom:14px"><input type="text" id="p" value="(\\w+)@(\\w+)\\.com" aria-label="Pattern" style="flex:1;min-width:200px"><input type="text" id="f" value="g" aria-label="Flags" style="width:90px"></div>
  <div class="split"><div class="col"><label for="t">Test text</label><textarea id="t" style="min-height:200px">Reach us at hello@toolbox.com or dev@example.com.</textarea></div>
  <div class="col"><span class="lbl">Highlighted</span><div class="hl" id="h"></div></div></div>
  <div class="col" style="margin-top:14px"><div class="status" id="s"></div><div class="matches" id="m"></div></div>`;
  const run = () => { const s = $('#s', el), t = $('#t', el).value, h = $('#h', el), m = $('#m', el); s.className = 'status'; m.innerHTML = '';
    let f = $('#f', el).value; if (!f.includes('g')) f += 'g'; let re;
    try { re = new RegExp($('#p', el).value, f); } catch (e) { h.textContent = t; s.textContent = e.message; s.classList.add('bad'); return; }
    if (!$('#p', el).value) { h.textContent = t; s.textContent = 'Enter a pattern.'; return; }
    const all = [...t.matchAll(re)].slice(0, 500); let last = 0, html = '';
    all.forEach(x => { html += esc(t.slice(last, x.index)) + '<mark>' + esc(x[0]) + '</mark>'; last = x.index + x[0].length; });
    h.innerHTML = html + esc(t.slice(last)); s.textContent = all.length + (all.length === 1 ? ' match' : ' matches'); s.classList.add(all.length ? 'ok' : 'bad');
    m.innerHTML = all.map((x, i) => `<div>#${i + 1} at ${x.index}: <b>${esc(x[0]) || '(empty)'}</b>${[...x].slice(1).map((g, j) => ` <span>$${j + 1}=</span>${esc(g ?? 'undefined')}`).join('')}</div>`).join(''); };
  el.querySelectorAll('input,textarea').forEach(x => x.oninput = run); run();
}});
