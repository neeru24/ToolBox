# ToolBox: All-in-One Developer Toolkit

Browser-based developer utilities. No build step, no backend, nothing leaves your machine.

**Tools:** JSON formatter · QR generator · Markdown previewer · Color picker · Password generator · Regex tester · Code formatter · Timestamp converter · Base64 encoder/decoder · URL encoder/decoder · JWT decoder

## Run
Open `index.html` in a browser, or serve the folder: `npx serve .` / `python3 -m http.server`.

## Structure
```
index.html        shell + script tags
css/style.css     theme (light/dark follows the OS)
js/app.js         tool registry, router, helpers ($, esc, ToolBox.copy/toast)
js/tools/*.js     one file per tool
vendor/           qrcode-generator, marked, DOMPurify, js-beautify (all MIT)
```

## Contributing a tool
Each tool is a single file in `js/tools/` that registers itself:
```js
ToolBox.register({ id: 'mytool', name: 'My Tool', icon: 'MT', desc: 'One line about it.',
  render(el) { el.innerHTML = '...'; /* wire up events with $('#x', el) */ } });
```
Add one `<script src="js/tools/mytool.js">` line to `index.html`. That's it; the sidebar and route (`#mytool`) appear automatically. Keep tools self-contained and don't touch other tools' files.
