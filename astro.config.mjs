// @ts-check
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';

import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import rehypeHighlight from 'rehype-highlight';
import { common } from 'lowlight';
import apache from 'highlight.js/lib/languages/apache';
import properties from 'highlight.js/lib/languages/properties';

// Last change of each blog post, keyed by slug (the file name), for the sitemap
const postsDir = './src/content/blog/posts';
const postLastmod = Object.fromEntries(
  fs.readdirSync(postsDir).map((file) => {
    const source = fs.readFileSync(`${postsDir}/${file}`, 'utf-8');
    const [, date] =
      source.match(/^updated:\s*"?([^"\n]+)"?$/m) ??
      source.match(/^date:\s*"?([^"\n]+)"?$/m) ??
      [];
    return [file.replace(/\.md$/, ''), date];
  }),
);

// Blog posts that were removed, redirected to the blog index
const removedPosts = [
  'php-agent-framework',
  'high-perfomance-tokenizer-in-php',
  'multi-agent-systems-in-php-a-practical-deep-research-implementation',
  'building-multi-agent-systems-in-laravel-a-practical-demo',
  'mysql-ai-toolkit-bringing-intelligence-to-your-database-layer-in-php',
  'how-to-create-a-rag-agent-with-neuron-adk-for-php',
  'vector-store-ai-agents-beyond-the-traditional-data-storage',
  'langchain-alternative-for-php-developers',
  'php-ai-agent-summarizing-youtube-videos',
  'system-prompt-for-ai-agents-in-php',
  'ai-agents-in-php-with-mcp-model-context-protocol',
];

// Open every link in blog posts in a new tab
function rehypeLinksInNewTab() {
  /** @param {any} node */
  const visit = (node) => {
    if (node.type === 'element' && node.tagName === 'a') {
      node.properties.target = '_blank';
      node.properties.rel = ['noopener', 'noreferrer'];
    }
    node.children?.forEach(visit);
  };
  return visit;
}

// https://astro.build/config
export default defineConfig({
  site: 'https://www.neuron-ai.dev',
  redirects: {
    ...Object.fromEntries(removedPosts.map((slug) => [`/blog/${slug}`, '/blog/'])),
    // Retired pages: the code is kept in src/pages/_*.astro (the "_" prefix keeps them out of the build)
    '/partners': '/',
    '/become-a-partner': '/',
  },
  markdown: {
    // Blog code snippets are highlighted with highlight.js at build time
    syntaxHighlight: false,
    processor: unified({
      rehypePlugins: [
        [rehypeHighlight, { languages: { ...common, apache, properties } }],
        rehypeLinksInNewTab,
      ],
    }),
  },
  integrations: [
    sitemap({
      serialize(item) {
        const slug = item.url.match(/\/blog\/([^/]+)\/$/)?.[1];
        if (slug && postLastmod[slug]) {
          item.lastmod = new Date(postLastmod[slug]).toISOString();
        }
        return item;
      },
    }),
  ],
  vite: {
    resolve: {
      alias: {
        '~components': fileURLToPath(new URL('./src/components', import.meta.url)),
        '~styles': fileURLToPath(new URL('./src/styles', import.meta.url)),
        '~assets': fileURLToPath(new URL('./src/assets', import.meta.url)),
        '~consts': fileURLToPath(new URL('./src/consts', import.meta.url)),
      },
    },
  },
});
