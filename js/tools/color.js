ToolBox.register({ id: 'color', name: 'Color Picker', icon: '◐', desc: 'Pick a color, copy it as HEX, RGB or HSL, and explore shades.',
render(el) {
  el.innerHTML = `<div class="split"><div class="col card"><div class="row"><input type="color" id="p" value="#2347f0" aria-label="Pick color"><input type="text" id="h" value="#2347f0" style="max-width:140px" aria-label="Hex value"></div>
  <div class="big" id="sw"></div><div class="status" id="s"></div></div>
  <div class="col card"><label>Formats (click Copy)</label><div id="f" class="col"></div></div></div>
  <div class="card col" style="margin-top:16px"><span class="lbl">Lighter to darker</span><div class="shades" id="sh"></div></div>`;
  const hex2rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const rgb2hex = (r, g, b) => '#' + [r, g, b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
  const rgb2hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2; let h = 0, s = 0;
    if (d) { s = d / (1 - Math.abs(2 * l - 1)); h = M == r ? ((g - b) / d) % 6 : M == g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360; } return [h, s * 100, l * 100]; };
  const hsl2rgb = (h, s, l) => { s /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)); return [f(0) * 255, f(8) * 255, f(4) * 255]; };
  const lum = ([r, g, b]) => { const f = v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
  const set = hex => { const rgb = hex2rgb(hex), [h, s, l] = rgb2hsl(...rgb); $('#p', el).value = hex; $('#h', el).value = hex; $('#sw', el).style.background = hex;
    const L = lum(rgb), vsW = (1.05) / (L + .05), vsB = (L + .05) / .05;
    $('#s', el).textContent = `Contrast: ${vsW.toFixed(1)}:1 on white, ${vsB.toFixed(1)}:1 on black`;
    const vals = [hex, `rgb(${rgb.join(', ')})`, `hsl(${Math.round(h)}, ${Math.round(s)}%, ${Math.round(l)}%)`];
    $('#f', el).innerHTML = vals.map(v => `<div class="out"><input type="text" readonly value="${v}"><button data-v="${v}">Copy</button></div>`).join('');
    $('#sh', el).innerHTML = [92, 82, 70, 58, l, 40, 30, 20, 10].map(L2 => { const x = rgb2hex(...hsl2rgb(h, s, L2)); return `<button style="background:${x};color:${L2 > 55 ? '#000' : '#fff'}" data-v="${x}" title="${x}">${x.slice(1)}</button>`; }).join('');
    el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => ToolBox.copy(b.dataset.v)); };
  $('#p', el).oninput = e => set(e.target.value);
  $('#h', el).oninput = e => { let v = e.target.value.trim(); if (/^#?[0-9a-f]{6}$/i.test(v)) set((v[0] == '#' ? v : '#' + v).toLowerCase()); };
  set('#2347f0');
}});
