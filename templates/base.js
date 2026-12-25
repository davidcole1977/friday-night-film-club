// The parts every page shares. `root` is the path back to the top of the site.
import { html } from './html.js';

export default ({ title, description, url, image, root, head, top, main, previous }) => html`<!DOCTYPE html>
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
<link rel="preload" href="${root}fonts/anton-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@300;400;500;700&family=Six+Caps&display=swap">
<link rel="stylesheet" href="${root}style.css">${head}
</head>
<body class="sans">
${top}
<main>
${main}
</main>
${previous}
<script src="${root}breakpoints.js"></script>
</body>
</html>
`;
