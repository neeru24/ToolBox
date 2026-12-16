ToolBox.register({ id: 'jwt', name: 'JWT Decoder', icon: 'JWT', desc: 'Decode a JWT header and payload and show when it expires. It does not check the signature.',
render(el) {
  el.innerHTML = `<div class="col" style="gap:16px">
  <div class="card col">
    <div style="font-size:13px;padding:10px 12px;border-left:3px solid var(--bad);background:var(--code);border-radius:6px"><b>This tool does not check the signature.</b> It only decodes the header and payload. Do not trust these values until your server verifies the token.</div>
    <label for="jwt-in">JSON Web Token</label>
    <textarea id="jwt-in" spellcheck="false" placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." style="min-height:140px"></textarea>
    <div class="status" id="jwt-status"></div>
  </div>
  <div class="split">
    <div class="col card"><label for="jwt-header">Header (decoded, signature not checked)</label>
      <textarea id="jwt-header" readonly spellcheck="false" style="min-height:180px"></textarea>
      <div class="bar"><button id="jwt-copy-header">Copy header</button></div></div>
    <div class="col card"><label for="jwt-payload">Payload (decoded, signature not checked)</label>
      <textarea id="jwt-payload" readonly spellcheck="false" style="min-height:180px"></textarea>
      <div class="bar"><button id="jwt-copy-payload">Copy payload</button></div></div>
  </div>
  <div class="card col" style="gap:6px"><span class="lbl">Expiry and times</span><div id="jwt-times" class="col" style="gap:6px"></div></div>
</div>`;

  const pad = n => String(n).padStart(2, '0');
  const fmtLocal = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  const fmtUtc = d => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())} UTC`;
  const tzLabel = d => { const off = -d.getTimezoneOffset(), sign = off >= 0 ? '+' : '-', a = Math.abs(off); return `UTC${sign}${pad(Math.floor(a / 60))}:${pad(a % 60)}`; };
  const rtf = typeof Intl !== 'undefined' && Intl.RelativeTimeFormat ? new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' }) : null;
  const relative = date => {
    const diff = date.getTime() - Date.now(), abs = Math.abs(diff);
    if (abs < 1000) return 'just now';
    const units = [['year', 31557600000], ['month', 2629800000], ['day', 86400000], ['hour', 3600000], ['minute', 60000], ['second', 1000]];
    for (const [unit, size] of units) {
      if (abs >= size) {
        const v = Math.round(diff / size);
        return rtf ? rtf.format(v, unit) : `${Math.abs(v)} ${unit}${Math.abs(v) === 1 ? '' : 's'} ${v > 0 ? 'from now' : 'ago'}`;
      }
    }
    return 'just now';
  };
  const timeParts = d => `${fmtLocal(d)} (${tzLabel(d)}) · ${fmtUtc(d)} · `;

  const bytesToText = bytes => new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  const toBase64Url = text => btoa(String.fromCharCode.apply(null, new TextEncoder().encode(text))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  // Decode one Base64URL part and parse it as a JSON object.
  const parsePart = (part, name) => {
    let raw = part.replace(/-/g, '+').replace(/_/g, '/');
    if (!raw || !/^[A-Za-z0-9+/]*={0,2}$/.test(raw) || raw.length % 4 === 1) throw new Error(`The ${name} is not valid Base64URL.`);
    if (raw.length % 4) raw += '='.repeat(4 - (raw.length % 4));
    let bin;
    try { bin = atob(raw); } catch (e) { throw new Error(`The ${name} is not valid Base64URL.`); }
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    let text;
    try { text = bytesToText(bytes); } catch (e) { throw new Error(`The ${name} is not valid UTF-8 text.`); }
    let obj;
    try { obj = JSON.parse(text); } catch (e) { throw new Error(`The ${name} is not valid JSON.`); }
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw new Error(`The ${name} must be a JSON object.`);
    return obj;
  };

  const row = (label, text, cls = '') => `<div class="status ${cls}" style="min-height:0;color:inherit"><b>${esc(label)}:</b> ${esc(text)}</div>`;

  const renderTimes = payload => {
    const box = $('#jwt-times', el), rows = [];
    const addTime = (key, label, kind) => {
      if (!(key in payload)) return false;
      const v = payload[key];
      if (typeof v !== 'number' || !isFinite(v)) { rows.push(row(label, `${key} is not a number.`, 'bad')); return true; }
      const d = new Date(v * 1000);
      if (isNaN(d.getTime())) { rows.push(row(label, `${key} is out of range.`, 'bad')); return true; }
      if (kind === 'exp') {
        const expired = d.getTime() <= Date.now();
        rows.push(row(label, timeParts(d) + (expired ? `expired ${relative(d)}` : `valid ${relative(d)}`), expired ? 'bad' : 'ok'));
      } else {
        rows.push(row(label, timeParts(d) + relative(d)));
      }
      return true;
    };
    addTime('exp', 'Expiry (exp)', 'exp');
    addTime('iat', 'Issued at (iat)', 'time');
    addTime('nbf', 'Not before (nbf)', 'time');
    if (!rows.length) rows.push(row('Times', 'This token has no exp, iat or nbf claim.'));
    box.innerHTML = rows.join('');
  };

  const run = () => {
    const s = $('#jwt-status', el), headerOut = $('#jwt-header', el), payloadOut = $('#jwt-payload', el), times = $('#jwt-times', el);
    s.className = 'status'; headerOut.value = ''; payloadOut.value = ''; times.innerHTML = '';
    const raw = $('#jwt-in', el).value.trim().replace(/^Bearer\s+/i, '').replace(/\s+/g, '');
    if (!raw) { s.textContent = 'Paste a JWT to decode. It does not need a valid signature.'; return; }
    const parts = raw.split('.');
    if (parts.length !== 3) { s.textContent = 'A JWT has 3 parts separated by dots: header.payload.signature.'; s.classList.add('bad'); return; }
    try {
      const header = parsePart(parts[0], 'header'), payload = parsePart(parts[1], 'payload');
      headerOut.value = JSON.stringify(header, null, 2);
      payloadOut.value = JSON.stringify(payload, null, 2);
      s.textContent = 'Decoded header and payload. Signature not checked.'; s.classList.add('ok');
      renderTimes(payload);
    } catch (e) {
      s.textContent = e.message; s.classList.add('bad');
    }
  };

  $('#jwt-in', el).oninput = run;
  $('#jwt-copy-header', el).onclick = () => ToolBox.copy($('#jwt-header', el).value);
  $('#jwt-copy-payload', el).onclick = () => ToolBox.copy($('#jwt-payload', el).value);

  // Start with a sample token whose payload has exp, iat and nbf claims.
  $('#jwt-in', el).value = toBase64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' })) + '.' +
    toBase64Url(JSON.stringify({ sub: '1234567890', name: 'John Doe', iat: 1700000000, nbf: 1700000000, exp: 2000000000 })) +
    '.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';
  run();
}});
