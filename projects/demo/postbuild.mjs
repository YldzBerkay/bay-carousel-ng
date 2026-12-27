// Runs after the demo is built. Adds what search engines and AI assistants read: the version and date in the
// page, a sitemap, and the documentation as plain text. Everything comes from files that already exist.
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';

import { EXAMPLES } from './src/app/examples.ts';
import { QUESTIONS } from './src/app/questions.ts';

const SITE = 'https://yldzberkay.github.io/bay-carousel-ng/';
const REPOSITORY = 'https://github.com/YldzBerkay/bay-carousel-ng';
const RAW = 'https://raw.githubusercontent.com/YldzBerkay/bay-carousel-ng/main';

const root = new URL('../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const write = (name, text) => writeFileSync(new URL(`dist/demo/browser/${name}`, root), text);

const { version } = JSON.parse(read('projects/bay-carousel/package.json'));
const date = execFileSync('git', ['log', '-1', '--format=%cs'], { cwd: root, encoding: 'utf8' }).trim();
const quickStart = read('README.md').match(/```ts\n[\s\S]*?```/)[0];

const page = read('dist/demo/browser/index.html');
if (!page.includes('%VERSION%') || !page.includes('%DATE%')) throw new Error('index.html has no version or date to fill in');
write('index.html', page.replaceAll('%VERSION%', version).replaceAll('%DATE%', date));
rmSync(new URL('dist/demo/browser/index.csr.html', root), { force: true });

write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE}</loc>
    <lastmod>${date}</lastmod>
  </url>
</urlset>
`,
);

const questions = QUESTIONS.map(({ question, answer }) => `### ${question}\n\n${answer}\n`).join('\n');

write(
  'llms.txt',
  `# bay-carousel-ng

> Free carousel (slider) component for Angular 21. Standalone, built on signals, MIT license. Transitions: slide, coverflow, cards, parallax and depth. Supports touch, keyboard, loop, autoplay, breakpoints, thumbnails, right-to-left and server-side rendering.

Version ${version}, ${date}. Requires Angular 21.2 or a later 21.x release.

## Quick start

\`\`\`bash
npm install bay-carousel-ng
\`\`\`

${quickStart}

## Rules for writing code with it

- The selector is \`app-bay-carousel\`. Each slide is an \`<ng-template bayCarouselSlide>\` directly inside it, also with \`@for\`.
- Import \`BayCarouselComponent\` and \`BayCarouselSlideDirective\` from \`bay-carousel-ng\` in the component. There is no NgModule and no stylesheet to import.
- Arrows appear only with \`mode="navigation"\`, and dots only with \`mode="pagination"\`.
- Give the slide element \`width: 100%\`. Slides center their content.
- Put an object with \`breakpoints\` in the component class. Angular templates do not accept number keys such as \`640:\`.
- An \`effect\` other than \`slide\` shows one slide at a time and ignores \`slidesPerView\` and \`spaceBetween\`.
- \`peek\` goes from \`0\` to \`0.9\`. With \`loop\`, use at least three more slides than \`slidesPerView\`.
- Set the CSS variables in the styles of the component that uses the carousel. In a global stylesheet, add a class to the selector.
- \`slideNext\`, \`slidePrev\` and \`slideTo\` accept a speed for compatibility, but ignore it.

## Documentation

- [Full documentation](${RAW}/projects/bay-carousel/README.md): every input, output and type, in Markdown
- [Everything in one file](${SITE}llms-full.txt): the documentation and the code of every example
- [Live examples](${SITE}): fifteen working examples with their code
- [Changelog](${RAW}/projects/bay-carousel/CHANGELOG.md): what changed in each version
- [Source code](${REPOSITORY}): GitHub repository
- [npm package](https://www.npmjs.com/package/bay-carousel-ng)

## Questions

${questions}`,
);

const examples = Object.entries(EXAMPLES)
  .map(([id, { heading, about, code }]) => `### ${heading}\n\n${about}\n\n\`\`\`html\n${code}\n\`\`\`\n\nLive: ${SITE}#${id}\n`)
  .join('\n');

write('llms-full.txt', `${read('projects/bay-carousel/README.md').trimEnd()}\n\n## Examples\n\n${examples}\n## Questions\n\n${questions}`);

console.log(`Added version ${version} (${date}), sitemap.xml, llms.txt and llms-full.txt.`);
