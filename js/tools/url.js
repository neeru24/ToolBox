ToolBox.register({ id: 'url', name: 'URL Encoder / Decoder', icon: 'URL', desc: 'Encode text for a URL query value and decode URL-encoded text back to plain text.',
render(el) {
  el.innerHTML = `<div class="split">
  <div class="col card"><label for="url-enc-in">Plain text</label>
    <textarea id="url-enc-in" spellcheck="false" placeholder="Hello, world! 🚀" style="min-height:180px"></textarea>
    <label for="url-enc-out">URL-encoded</label>
    <textarea id="url-enc-out" readonly spellcheck="false" style="min-height:180px"></textarea>
    <div class="bar"><button class="pri" id="url-enc-copy">Copy encoded</button><span class="status" id="url-enc-status"></span></div></div>
  <div class="col card"><label for="url-dec-in">URL-encoded</label>
    <textarea id="url-dec-in" spellcheck="false" placeholder="Hello%2C%20world%21%20%F0%9F%9A%80" style="min-height:180px"></textarea>
    <label for="url-dec-out">Plain text</label>
    <textarea id="url-dec-out" readonly spellcheck="false" style="min-height:180px"></textarea>
    <div class="bar"><button class="pri" id="url-dec-copy">Copy text</button><span class="status" id="url-dec-status"></span></div></div>
</div>`;

  // encodeURIComponent keeps URL syntax safe; decodeURIComponent reads each %XX as UTF-8.
  const encode = () => {
    const input = $('#url-enc-in', el), out = $('#url-enc-out', el), s = $('#url-enc-status', el);
    s.className = 'status';
    if (!input.value) { out.value = ''; s.textContent = 'Type some text to encode.'; return; }
    try {
      out.value = encodeURIComponent(input.value);
      s.textContent = 'Encoded for use in a URL query value.'; s.classList.add('ok');
    } catch (e) {
      out.value = ''; s.textContent = 'Could not encode this text. Check for broken emoji or lone surrogates.'; s.classList.add('bad');
    }
  };

  const decode = () => {
    const input = $('#url-dec-in', el), out = $('#url-dec-out', el), s = $('#url-dec-status', el);
    s.className = 'status';
    if (!input.value) { out.value = ''; s.textContent = 'Paste URL-encoded text to decode.'; return; }
    try {
      out.value = decodeURIComponent(input.value);
      s.textContent = 'Decoded as UTF-8 text.'; s.classList.add('ok');
    } catch (e) {
      out.value = ''; s.textContent = 'This is not valid URL-encoded text. Check for a lone % or a bad %XX code.'; s.classList.add('bad');
    }
  };

  $('#url-enc-in', el).oninput = encode;
  $('#url-dec-in', el).oninput = decode;
  $('#url-enc-copy', el).onclick = () => ToolBox.copy($('#url-enc-out', el).value);
  $('#url-dec-copy', el).onclick = () => ToolBox.copy($('#url-dec-out', el).value);

  // Start with a worked example that includes Unicode characters.
  $('#url-enc-in', el).value = 'Hello, world! 🚀';
  encode();
  $('#url-dec-in', el).value = $('#url-enc-out', el).value;
  decode();
}});
