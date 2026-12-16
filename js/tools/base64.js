ToolBox.register({ id: 'base64', name: 'Base64 Encoder / Decoder', icon: 'B64', desc: 'Encode Unicode text to Base64 and decode Base64 back to text.',
render(el) {
  el.innerHTML = `<div class="split">
  <div class="col card"><label for="b64-enc-in">Text</label>
    <textarea id="b64-enc-in" spellcheck="false" placeholder="Hello, world! 👋" style="min-height:180px"></textarea>
    <label for="b64-enc-out">Base64</label>
    <textarea id="b64-enc-out" readonly spellcheck="false" style="min-height:180px"></textarea>
    <div class="bar"><button class="pri" id="b64-enc-copy">Copy Base64</button><span class="status" id="b64-enc-status"></span></div></div>
  <div class="col card"><label for="b64-dec-in">Base64</label>
    <textarea id="b64-dec-in" spellcheck="false" placeholder="SGVsbG8sIHdvcmxkISDwn5GL" style="min-height:180px"></textarea>
    <label for="b64-dec-out">Text</label>
    <textarea id="b64-dec-out" readonly spellcheck="false" style="min-height:180px"></textarea>
    <div class="bar"><button class="pri" id="b64-dec-copy">Copy text</button><span class="status" id="b64-dec-status"></span></div></div>
</div>`;

  const enc = new TextEncoder();
  // fatal: true rejects bytes that are not valid UTF-8 instead of showing broken text.
  const dec = new TextDecoder('utf-8', { fatal: true });

  // Convert bytes to a binary string in chunks, so large inputs do not overflow the call stack.
  const bytesToBinary = bytes => {
    let s = '';
    const step = 0x8000;
    for (let i = 0; i < bytes.length; i += step) s += String.fromCharCode.apply(null, bytes.subarray(i, i + step));
    return s;
  };

  const encode = () => {
    const input = $('#b64-enc-in', el), out = $('#b64-enc-out', el), s = $('#b64-enc-status', el);
    s.className = 'status';
    if (!input.value) { out.value = ''; s.textContent = 'Type some text to encode.'; return; }
    try {
      out.value = btoa(bytesToBinary(enc.encode(input.value)));
      s.textContent = 'Valid Base64.'; s.classList.add('ok');
    } catch (e) {
      out.value = ''; s.textContent = 'Could not encode this text.'; s.classList.add('bad');
    }
  };

  const decode = () => {
    const input = $('#b64-dec-in', el), out = $('#b64-dec-out', el), s = $('#b64-dec-status', el);
    s.className = 'status';
    // Ignore spaces and line breaks. Accept URL-safe letters and add missing padding.
    let raw = input.value.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
    if (!raw) { out.value = ''; s.textContent = 'Paste Base64 to decode.'; return; }
    if (!/^[A-Za-z0-9+/]*={0,2}$/.test(raw) || raw.length % 4 === 1) {
      out.value = ''; s.textContent = 'This is not valid Base64.'; s.classList.add('bad'); return;
    }
    if (raw.length % 4) raw += '='.repeat(4 - (raw.length % 4));
    try {
      const bin = atob(raw);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      out.value = dec.decode(bytes);
      s.textContent = 'Decoded as UTF-8 text.'; s.classList.add('ok');
    } catch (e) {
      out.value = '';
      s.textContent = e instanceof TypeError && /decode/i.test(e.message) ? 'The bytes are not valid UTF-8 text.' : 'This is not valid Base64.';
      s.classList.add('bad');
    }
  };

  $('#b64-enc-in', el).oninput = encode;
  $('#b64-dec-in', el).oninput = decode;
  $('#b64-enc-copy', el).onclick = () => ToolBox.copy($('#b64-enc-out', el).value);
  $('#b64-dec-copy', el).onclick = () => ToolBox.copy($('#b64-dec-out', el).value);

  // Start with a worked example that includes Unicode characters.
  $('#b64-enc-in', el).value = 'Hello, world! 👋';
  encode();
  $('#b64-dec-in', el).value = $('#b64-enc-out', el).value;
  decode();
}});
