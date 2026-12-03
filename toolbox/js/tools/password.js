ToolBox.register({ id: 'password', name: 'Password Generator', icon: '✱', desc: 'Strong random passwords, generated in your browser and never sent anywhere.',
render(el) {
  el.innerHTML = `<div class="card col" style="max-width:720px"><div class="pw" id="o"></div><div class="meter"><i id="m"></i></div><div class="status" id="s"></div>
  <label>Length: <b id="ln">20</b></label><input type="range" id="l" min="8" max="64" value="20">
  <div class="checks"><label><input type="checkbox" id="u" checked>Uppercase</label><label><input type="checkbox" id="w" checked>Lowercase</label><label><input type="checkbox" id="d" checked>Numbers</label><label><input type="checkbox" id="y" checked>Symbols</label></div>
  <div class="bar"><button class="pri" id="g">Generate</button><button id="c">Copy</button></div></div>`;
  const sets = { u: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', w: 'abcdefghijklmnopqrstuvwxyz', d: '0123456789', y: '!@#$%^&*()-_=+[]{};:,.?' };
  const rnd = n => { const lim = 2 ** 32 - (2 ** 32 % n); let x; do { x = crypto.getRandomValues(new Uint32Array(1))[0]; } while (x >= lim); return x % n; };
  const gen = () => { const on = Object.keys(sets).filter(k => $('#' + k, el).checked), len = +$('#l', el).value; $('#ln', el).textContent = len;
    if (!on.length) { $('#o', el).textContent = ''; $('#s', el).textContent = 'Select at least one character type.'; $('#m', el).style.width = 0; return; }
    const pool = on.map(k => sets[k]).join(''); const out = on.map(k => sets[k][rnd(sets[k].length)]);
    while (out.length < len) out.push(pool[rnd(pool.length)]);
    for (let i = out.length - 1; i > 0; i--) { const j = rnd(i + 1); [out[i], out[j]] = [out[j], out[i]]; }
    $('#o', el).textContent = out.join(''); const bits = Math.round(len * Math.log2(pool.length));
    $('#s', el).textContent = `${bits} bits of entropy · ${bits < 50 ? 'Weak' : bits < 75 ? 'Fair' : bits < 100 ? 'Strong' : 'Excellent'}`; $('#m', el).style.width = Math.min(100, bits / 1.4) + '%'; };
  el.querySelectorAll('input').forEach(x => x.oninput = gen); $('#g', el).onclick = gen; $('#c', el).onclick = () => ToolBox.copy($('#o', el).textContent); gen();
}});
