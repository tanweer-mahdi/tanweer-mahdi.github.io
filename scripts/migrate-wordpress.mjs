#!/usr/bin/env node
// One-off migration of a WordPress (WXR) export into Astro content files.
//
//   node scripts/migrate-wordpress.mjs <export.xml> [--force]
//
// Writes one folder per post to src/content/posts/<slug>/ (or src/content/archive/<slug>/) containing index.md
// and any images the post uses (downloaded from the live WordPress site).
// Drafts are migrated with `draft: true`, so they are kept but not published.
//
// The export itself is git-ignored because it contains author and commenter
// email addresses. Only the converted posts are committed.

import { XMLParser } from 'fast-xml-parser';
import TurndownService from 'turndown';
import { gfm } from 'turndown-plugin-gfm';
import * as he from 'he';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const [exportPath, ...flags] = process.argv.slice(2);
if (!exportPath) {
  console.error('usage: node scripts/migrate-wordpress.mjs <export.xml> [--force]');
  process.exit(1);
}
const force = flags.includes('--force');
const OUT_DIR = path.resolve('src/content/posts');
// Posts moved to the archive section after the migration; regenerate them there.
const ARCHIVE_DIR = path.resolve('src/content/archive');
const ARCHIVED_SLUGS = new Set(['monologue']);

// Readable ASCII slugs for posts whose WordPress slug was Bengali or missing.
const SLUG_OVERRIDES = {
  'মনোলগ': 'monologue',
  'আব্বু': 'abbu',
  'টাইমসিরিজ ফোরকাস্টিং, ড্যানিয়েল কানেম্যান এবং নিকোলাস নাসিম তালেব':
    'timeseries-forecasting-kahneman-and-taleb',
  'স্যালি ক্লার্ক এবং জামির হোসেন': 'sally-clark-and-jamir-hossain',
  'বাংলাদেশের মোবাইল যোগাযোগের একাল': 'mobile-communication-in-bangladesh-today',
  'লাল গুল্লিপ': 'lal-gullip',
  'LLMs are the grandest Power-Knowledge Artifact': 'llms-are-the-grandest-power-knowledge-artifact',
};

// Old top-level WordPress categories. Language now comes from the text itself, so these
// are dropped; every other category becomes a tag.
const DROPPED_CATEGORIES = new Set(['বাংলা', 'Math and Tech']);

// ---------------------------------------------------------------------------

const parser = new XMLParser({
  ignoreAttributes: false,
  cdataPropName: false,
  isArray: (name) => ['item', 'category', 'wp:postmeta', 'wp:comment'].includes(name),
});
const xml = parser.parse(await readFile(exportPath, 'utf8'));
const items = xml.rss.channel.item;

const text = (v) => (v == null ? '' : typeof v === 'object' ? String(v['#text'] ?? '') : String(v));

const slugify = (s) =>
  s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const isMostlyBengali = (s) => {
  const bn = (s.match(/[ঀ-৿]/g) || []).length;
  const latin = (s.match(/[A-Za-z]/g) || []).length;
  return bn > latin;
};

// Minimal port of WordPress's wpautop for posts written in the classic editor.
const autop = (html) =>
  html
    .split(/\n\s*\n/)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk) => (/^<(p|h\d|ul|ol|pre|blockquote|figure|div|table)/i.test(chunk) ? chunk : `<p>${chunk.replace(/\n/g, '<br>')}</p>`))
    .join('\n');

// ---------------------------------------------------------------------------
// Math: WordPress.com writes LaTeX as `$latex ... &s=1$`. Swap each one for an
// alphanumeric token before Turndown runs (so it cannot escape the backslashes
// and underscores), then restore it as `$...$` or a `$$` display block.

function extractMath(html) {
  const math = [];
  const clean = (tex) =>
    he
      .decode(tex.replace(/<br\s*\/?>/gi, ' '))
      .replace(/(&|&amp;)(s|bg|fg)=[^&$\s]*/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  const token = (tex, display, tag) => {
    math.push({ tex: clean(tex) + (tag ? ` \\tag{${tag}}` : ''), display });
    return `MATHTOKEN${math.length - 1}X`;
  };
  // A paragraph that holds nothing but one formula becomes display math. An
  // equation number written after it ("$latex x$ ... (3)") becomes \tag{3}.
  html = html.replace(
    /<p([^>]*)>\s*\$latex\s([^$]*)\$\s*(?:(?:\.{2,}|…)?\s*\((\d+[a-z]?)\))?\s*<\/p>/g,
    (_, attrs, tex, tag) => `<p${attrs}>${token(tex, true, tag)}</p>`,
  );
  html = html.replace(/\$latex\s([^$]*)\$/g, (_, tex) => token(tex, false));
  return { html, math };
}

function restoreMath(md, math) {
  return md.replace(/MATHTOKEN(\d+)X/g, (_, i) => {
    const { tex, display } = math[Number(i)];
    return display ? `\n$$\n${tex}\n$$\n` : `$${tex}$`;
  });
}

// ---------------------------------------------------------------------------
// Embeds: YouTube becomes a privacy-friendly iframe, GitHub Gists are inlined
// as code blocks so the post does not depend on gist.github.com's script.

const rawBlocks = [];
const rawToken = (content) => {
  rawBlocks.push(content);
  return `<p>RAWTOKEN${rawBlocks.length - 1}X</p>`;
};

function youtubeId(url) {
  const m = url.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/);
  return m ? m[1] : null;
}

function gistAsCode(url) {
  const [, id, fileAnchor] = url.match(/gist\.github\.com\/[^/]+\/([0-9a-f]+)(?:#file-(.+))?/) || [];
  if (!id) return null;
  try {
    const gist = JSON.parse(execFileSync('gh', ['api', `gists/${id}`], { encoding: 'utf8' }));
    const files = Object.values(gist.files);
    const wanted =
      files.find((f) => fileAnchor && f.filename.toLowerCase().replace(/[^a-z0-9]+/g, '-') === fileAnchor) || files[0];
    const lang = { m: 'matlab', jl: 'julia', py: 'python' }[wanted.filename.split('.').pop()] || '';
    return `\`\`\`${lang}\n${wanted.content.trimEnd()}\n\`\`\`\n\n<small>Source: [${wanted.filename}](${url.split('#')[0]})</small>`;
  } catch (err) {
    console.warn(`  ! could not fetch gist ${url}: ${err.message}`);
    return null;
  }
}

function replaceEmbeds(html) {
  return html.replace(/<!-- wp:embed (\{.*?\}) -->[\s\S]*?<!-- \/wp:embed -->/g, (_, json) => {
    const { url } = JSON.parse(json);
    const yt = youtubeId(url);
    if (yt) {
      return rawToken(
        `<div class="embed-video"><iframe src="https://www.youtube-nocookie.com/embed/${yt}" title="YouTube video" loading="lazy" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`,
      );
    }
    if (url.includes('gist.github.com')) {
      const code = gistAsCode(url);
      if (code) return rawToken(code);
    }
    console.warn(`  ! unhandled embed ${url}; kept as a link`);
    return `<p><a href="${url}">${url}</a></p>`;
  });
}

// ---------------------------------------------------------------------------
// Images: download each one next to the post so Astro can optimise it.

async function localiseImages(html, postDir) {
  const downloads = [];
  html = html.replace(/<img([^>]*?)src="([^"]+)"([^>]*)>/g, (whole, before, src, after) => {
    if (!/wordpress\.com|wp-content\/uploads|files\.wordpress/.test(src)) return whole;
    const original = src.split('?')[0];
    const filename = path.basename(new URL(original).pathname).toLowerCase();
    downloads.push({ url: original, file: path.join(postDir, filename) });
    return `<img${before}src="./${filename}"${after}>`;
  });
  for (const { url, file } of downloads) {
    if (existsSync(file) && !force) continue;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`download failed (${res.status}): ${url}`);
    await writeFile(file, Buffer.from(await res.arrayBuffer()));
    console.log(`  ↓ ${path.relative(process.cwd(), file)}`);
  }
  return html;
}

// ---------------------------------------------------------------------------

const turndown = new TurndownService({
  headingStyle: 'atx',
  codeBlockStyle: 'fenced',
  bulletListMarker: '-',
  emDelimiter: '*',
  hr: '---',
});
turndown.use(gfm);
// <pre> without an inner <code> (WordPress "preformatted" blocks).
turndown.addRule('preformatted', {
  filter: (node) => node.nodeName === 'PRE' && !node.querySelector('code'),
  replacement: (_, node) => `\n\n\`\`\`\n${node.textContent.replace(/\n+$/, '')}\n\`\`\`\n\n`,
});
turndown.addRule('figcaption', {
  filter: 'figcaption',
  replacement: (content) => (content.trim() ? `\n\n*${content.trim()}*\n\n` : ''),
});

function toMarkdown(html) {
  html = html.replace(/<!-- \/?wp:[\s\S]*?-->/g, '').replace(/<p[^>]*>\s*<\/p>/g, '');
  // Preformatted blocks use <br> for line breaks, which textContent would drop.
  html = html.replace(/<pre[\s\S]*?<\/pre>/g, (pre) => pre.replace(/<br\s*\/?>/gi, '\n'));
  const { html: withTokens, math } = extractMath(html);
  let md = turndown.turndown(withTokens);
  md = restoreMath(md, math);
  md = md.replace(/RAWTOKEN(\d+)X/g, (_, i) => rawBlocks[Number(i)]);
  return md.replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

function describe(md) {
  const firstPara = md
    .split(/\n\n/)
    .find((p) => p.trim() && !/^(#|\$\$|```|!\[|<|>|-\s|\d+\.)/.test(p.trim()));
  if (!firstPara) return '';
  const plain = firstPara
    .replace(/\$[^$]*\$/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`\\]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (plain.length <= 180) return plain;
  return plain.slice(0, 180).replace(/\s+\S*$/, '') + '…';
}

const yamlString = (s) => JSON.stringify(s);

// ---------------------------------------------------------------------------

function slugFor(item) {
  const title = he.decode(text(item.title)).trim();
  const wpSlug = decodeURIComponent(text(item['wp:post_name']));
  return SLUG_OVERRIDES[title] || SLUG_OVERRIDES[wpSlug] || (wpSlug && /^[a-z0-9-]+$/.test(wpSlug) ? wpSlug : slugify(title));
}

// Links between posts point at old WordPress permalinks
// (smhasan.com/2020/07/25/<slug>/). Point them at the new /blog/<slug>/ pages.
const postByWpSlug = new Map(
  items
    .filter((item) => text(item['wp:post_type']) === 'post' && text(item['wp:post_name']))
    .map((item) => [
      decodeURIComponent(text(item['wp:post_name'])).toLowerCase(),
      { slug: slugFor(item), title: he.decode(text(item.title)).trim() },
    ]),
);
const PERMALINK = /https?:\/\/(?:www\.)?smhasan\.com\/\d{4}\/\d{2}\/\d{2}\/([^/)\s]+)\/?/g;
function rewriteInternalLinks(md) {
  const lookup = (wpSlug, whole) => {
    const post = postByWpSlug.get(decodeURIComponent(wpSlug).toLowerCase());
    if (!post) console.warn(`  ! no post found for link ${whole}`);
    return post;
  };
  // Inside a Markdown link target: swap the URL only.
  md = md.replace(new RegExp(`\\]\\(${PERMALINK.source}\\)`, 'g'), (whole, wpSlug) => {
    const post = lookup(wpSlug, whole);
    return post ? `](/blog/${post.slug}/)` : whole;
  });
  // A bare URL in the text: turn it into a link titled with the post's name.
  return md.replace(PERMALINK, (whole, wpSlug) => {
    const post = lookup(wpSlug, whole);
    return post ? `[${post.title}](/blog/${post.slug}/)` : whole;
  });
}

let written = 0;
for (const item of items) {
  if (text(item['wp:post_type']) !== 'post') continue;
  const status = text(item['wp:status']);
  if (!['publish', 'draft'].includes(status)) continue;

  const title = he.decode(text(item.title)).trim();
  const body = text(item['content:encoded']);
  if (!body.trim()) {
    console.log(`- skipping empty ${status}: ${title}`);
    continue;
  }

  const slug = slugFor(item);
  const postDir = path.join(ARCHIVED_SLUGS.has(slug) ? ARCHIVE_DIR : OUT_DIR, slug);
  const outFile = path.join(postDir, 'index.md');
  if (existsSync(outFile) && !force) {
    console.log(`- exists, skipping (use --force): ${slug}`);
    continue;
  }
  console.log(`+ ${status.padEnd(7)} ${slug}`);
  await mkdir(postDir, { recursive: true });

  const categories = (item.category || []).map((c) => he.decode(text(c)).trim());
  const tags = [...new Set(categories.filter((c) => !DROPPED_CATEGORIES.has(c)).map((c) => c.toLowerCase()))];

  let html = /<!-- wp:|<p[\s>]/.test(body) ? body : autop(body);
  html = replaceEmbeds(html);
  html = await localiseImages(html, postDir);
  const md = rewriteInternalLinks(toMarkdown(html));

  const date = text(item['wp:post_date']).slice(0, 10);
  const modified = text(item['wp:post_modified']).slice(0, 10);
  const lang = isMostlyBengali(title + md) ? 'bn' : 'en';

  const front = [
    '---',
    `title: ${yamlString(title)}`,
    `description: ${yamlString(describe(md))}`,
    `date: ${date}`,
    ...(modified && modified > date && status === 'publish' ? [`updated: ${modified}`] : []),
    `tags: [${tags.map(yamlString).join(', ')}]`,
    ...(lang === 'bn' ? ['lang: bn'] : []),
    ...(status === 'draft' ? ['draft: true'] : []),
    '---',
    '',
  ].join('\n');

  await writeFile(outFile, front + md);
  written++;
}
console.log(`\nWrote ${written} posts to ${path.relative(process.cwd(), OUT_DIR)}/ and ${path.relative(process.cwd(), ARCHIVE_DIR)}/`);
