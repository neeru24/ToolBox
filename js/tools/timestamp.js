ToolBox.register({ id: 'timestamp', name: 'Timestamp Converter', icon: 'TS', desc: 'Convert Unix timestamps to dates and dates to timestamps, in local and UTC time.',
render(el) {
  el.innerHTML = `<div class="split">
  <div class="col card"><label for="ts">Unix timestamp (seconds or milliseconds)</label>
    <div class="row"><input type="text" id="ts" inputmode="decimal" placeholder="1765881600" aria-label="Unix timestamp" style="flex:1;min-width:180px"><button class="pri" id="ts-now">Now</button></div>
    <div class="status" id="ts-status"></div><div class="col" id="ts-out"></div></div>
  <div class="col card"><label for="dt">Local date and time</label>
    <div class="row"><input type="datetime-local" id="dt" step="1" aria-label="Local date and time" style="flex:1;min-width:180px;font:14px/1.5 var(--mono);background:var(--code);color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:10px 12px"><button class="pri" id="dt-now">Now</button></div>
    <div class="status" id="dt-status"></div><div class="col" id="dt-out"></div></div>
</div>`;

  const pad = n => String(n).padStart(2, '0');
  const fmtLocal = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  const fmtUtc = d => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())} UTC`;
  const tzLabel = d => { const off = -d.getTimezoneOffset(), sign = off >= 0 ? '+' : '-', a = Math.abs(off); return `UTC${sign}${pad(Math.floor(a / 60))}:${pad(a % 60)}`; };
  const toInputValue = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  const rtf = typeof Intl !== 'undefined' && Intl.RelativeTimeFormat ? new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' }) : null;
  const relative = ms => {
    const diff = ms - Date.now(), abs = Math.abs(diff);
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
  const showRows = (box, rows) => {
    box.innerHTML = rows.map(([label, value]) => `<div class="col" style="gap:4px"><span class="lbl">${esc(label)}</span><div class="out"><input type="text" readonly value="${esc(value)}" aria-label="${esc(label)}"><button data-copy="${esc(value)}">Copy</button></div></div>`).join('');
    box.querySelectorAll('[data-copy]').forEach(b => b.onclick = () => ToolBox.copy(b.dataset.copy));
  };

  // Timestamp -> date. Values under 1e11 are read as seconds, larger values as milliseconds.
  const fromTs = () => {
    const input = $('#ts', el), s = $('#ts-status', el), box = $('#ts-out', el);
    s.className = 'status';
    const raw = input.value.trim();
    if (!raw) { box.innerHTML = ''; s.textContent = 'Enter a Unix timestamp.'; return; }
    if (!/^-?\d+(\.\d+)?$/.test(raw)) { box.innerHTML = ''; s.textContent = 'Use digits only, for example 1765881600.'; s.classList.add('bad'); return; }
    const n = Number(raw);
    if (!Number.isFinite(n)) { box.innerHTML = ''; s.textContent = 'This timestamp is out of range.'; s.classList.add('bad'); return; }
    const isSeconds = Math.abs(n) < 1e11;
    const d = new Date(isSeconds ? n * 1000 : n);
    if (isNaN(d.getTime())) { box.innerHTML = ''; s.textContent = 'This timestamp is out of range.'; s.classList.add('bad'); return; }
    s.textContent = 'Valid timestamp (' + (isSeconds ? 'seconds' : 'milliseconds') + ').'; s.classList.add('ok');
    showRows(box, [
      ['Local time (' + tzLabel(d) + ')', fmtLocal(d)],
      ['UTC time', fmtUtc(d)],
      ['ISO 8601', d.toISOString()],
      ['Relative to now', relative(d.getTime())]
    ]);
  };

  // Local date and time -> timestamp.
  const fromDate = () => {
    const input = $('#dt', el), s = $('#dt-status', el), box = $('#dt-out', el);
    s.className = 'status';
    if (!input.value) { box.innerHTML = ''; s.textContent = 'Pick a date and time.'; return; }
    const d = new Date(input.value);
    if (isNaN(d.getTime())) { box.innerHTML = ''; s.textContent = 'This date is not valid.'; s.classList.add('bad'); return; }
    showRows(box, [
      ['Unix timestamp (seconds)', String(Math.floor(d.getTime() / 1000))],
      ['Unix timestamp (milliseconds)', String(d.getTime())],
      ['ISO 8601', d.toISOString()],
      ['Relative to now', relative(d.getTime())]
    ]);
  };

  const setNow = () => { const d = new Date(); $('#ts', el).value = Math.floor(d.getTime() / 1000); $('#dt', el).value = toInputValue(d); fromTs(); fromDate(); };
  $('#ts', el).oninput = fromTs;
  $('#dt', el).oninput = fromDate;
  $('#ts-now', el).onclick = () => { $('#ts', el).value = Math.floor(Date.now() / 1000); fromTs(); };
  $('#dt-now', el).onclick = () => { $('#dt', el).value = toInputValue(new Date()); fromDate(); };
  setNow();
}});
