ToolBox.register({ id: 'format', name: 'Code Formatter', icon: '</>', desc: 'Beautify JavaScript, CSS, HTML or JSON.',
render(el) {
  el.innerHTML = `<div class="bar" style="margin-bottom:14px"><select id="l" style="width:auto" aria-label="Language"><option value="js">JavaScript</option><option value="css">CSS</option><option value="html">HTML</option><option value="json">JSON</option></select>
  <select id="n" style="width:auto" aria-label="Indent"><option value="2">2 spaces</option><option value="4">4 spaces</option></select><button class="pri" id="f">Format</button><button id="c">Copy result</button><span class="status" id="s"></span></div>
  <div class="split"><div class="col"><label for="i">Input</label><textarea id="i" spellcheck="false">function hello(a,b){if(a>b){return a}else{return b}}</textarea></div><div class="col"><label for="o">Result</label><textarea id="o" readonly spellcheck="false"></textarea></div></div>`;
  $('#f', el).onclick = () => { const s = $('#s', el), v = $('#l', el).value, o = { indent_size: +$('#n', el).value, preserve_newlines: true }; s.className = 'status';
    try { const src = $('#i', el).value; $('#o', el).value = v === 'css' ? beautifier.css(src, o) : v === 'html' ? beautifier.html(src, o) : v === 'json' ? JSON.stringify(JSON.parse(src), null, o.indent_size) : beautifier.js(src, o); s.textContent = 'Formatted'; s.classList.add('ok');
    } catch (e) { s.textContent = e.message; s.classList.add('bad'); } };
  $('#c', el).onclick = () => ToolBox.copy($('#o', el).value);
}});
