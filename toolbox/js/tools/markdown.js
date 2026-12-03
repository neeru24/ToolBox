ToolBox.register({ id: 'markdown', name: 'Markdown Preview', icon: 'M↓', desc: 'Write Markdown on the left, see it rendered on the right.',
render(el) {
  el.innerHTML = `<div class="split"><div class="col"><label for="i">Markdown</label><textarea id="i" spellcheck="false"></textarea></div><div class="col"><span class="lbl">Preview</span><div class="preview" id="p"></div></div></div>
  <div class="bar" style="margin-top:14px"><button id="c">Copy HTML</button></div>`;
  const i = $('#i', el), p = $('#p', el);
  i.value = '# Hello, ToolBox\n\nWrite **Markdown** here.\n\n- Lists\n- `inline code`\n- [Links](https://example.com)\n\n```js\nconsole.log("code blocks too");\n```\n\n> Quotes and tables work as well.\n\n| Tool | Status |\n|------|--------|\n| Markdown | Ready |\n';
  const up = () => p.innerHTML = DOMPurify.sanitize(marked.parse(i.value));
  i.oninput = up; up(); $('#c', el).onclick = () => ToolBox.copy(p.innerHTML);
}});
