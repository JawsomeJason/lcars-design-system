// docs/parts.html: every part live in every era, with the markup to copy.
import { parts, operations, transporter } from './parts.mjs';
const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
export const partsPage = ({ themes, header }) => `<!doctype html>
<!-- ${header('').trim()} -->
<html lang="en" data-lcars-theme="tng">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>LCARS parts</title>
<link rel="stylesheet" href="css/fonts.css">
<link rel="stylesheet" href="css/roles.css">
<link rel="stylesheet" href="css/lcars.css">
<link rel="stylesheet" href="parts.css">
<script type="module" src="parts.js"></script>
</head>
<body>
<main>
<div class="lcars-box"><div class="lcars-screen">
<div class="lcars-bar"><h1 class="lcars-cut">LCARS parts</h1><span class="lcars-seg"></span><span class="lcars-seg" data-lcars-size="s" data-lcars-color="accent"></span><span class="lcars-seg lcars-end"></span></div>
<fieldset class="pick" data-set="theme"><legend>Era</legend>${themes.map((t, i) => `<label class="lcars-button"><input type="radio" name="theme" value="${t.id}"${i ? '' : ' checked'}><span>${t.title}</span></label>`).join('')}</fieldset>
<fieldset class="pick" data-set="mode"><legend>Mode</legend>${['dark', 'light', 'print'].map((m, i) => `<label class="lcars-button"><input type="radio" name="mode" value="${m}"${i ? '' : ' checked'}><span>${m}</span></label>`).join('')}</fieldset>
</div></div>
<section id="operations" data-part><h2>A whole screen</h2><p>Every part together. Narrow the window and it becomes a phone screen.</p>${operations()}</section>
<section id="transporter" data-part><h2>Transporter</h2><p>Real sliders. Pull the three tall bars down to energize.</p>${transporter()}</section>
${parts.map((p) => `<section id="${p.id}" data-part><h2>${p.title}</h2><p>${p.note}</p>${p.html}<details><summary>Markup</summary><pre tabindex="0"><code>${esc(p.html)}</code></pre></details></section>`).join('\n')}
</main>
</body>
</html>
`;
