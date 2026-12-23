// The parts every page shares. `root` is the path back to the top of the site.
import { html } from './html.js';

export default ({ title, description, url, image, root, nav, main, previous }) => html`<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Friday Night Film Club">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@300;400;500;700&family=Anton&family=Six+Caps&display=swap">
<link rel="stylesheet" href="${root}style.css">
</head>
<body class="sans">
${nav}
<main>
${main}
</main>
<footer class="end col">${previous}
<p class="bill"><span>Friday Night Film Club</span> <i>presents</i> <span>Two Eejits</span> <i>in</i> <span>Every Second Friday</span></p>
<ul class="badges"><li><b>2</b><span>Two eejits<br>strongly cautioned</span></li><li><b>FNFC</b><span>Friday Night<br>Film Club</span></li><li><span>Challenging, cult, art house<br>or just slightly crap</span></li></ul></footer>
<script src="${root}fit.js"></script>
<script src="${root}breakpoints.js"></script>
</body>
</html>
`;
