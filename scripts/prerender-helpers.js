import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import {
  CANONICAL_HOST,
  PUBLIC_ROUTES,
  buildReviewDetailMetadata,
  generateSitemapXml,
} from '../src/seo/routes.js';

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/i;

/**
 * Validates that a review slug contains only safe URL characters (no path traversal).
 * @param {string} slug
 * @returns {boolean}
 */
export function isValidReviewSlug(slug) {
  return typeof slug === 'string' && slug.length > 0 && slug.length <= 280 && SLUG_REGEX.test(slug);
}

export function escapeHtml(str = '') {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function escapeAttr(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Atomically writes a file using a temporary sibling file and rename, with Windows
 * EBUSY/EPERM retry handling so Apache never serves partially written HTML.
 */
export function safeWriteFileSync(filePath, content, retries = 5, delayMs = 150) {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const tempPath = `${filePath}.tmp.${process.pid}.${Date.now()}`;

  for (let i = 0; i < retries; i++) {
    try {
      fs.writeFileSync(tempPath, content, 'utf-8');
      fs.renameSync(tempPath, filePath);
      return;
    } catch (err) {
      if (fs.existsSync(tempPath)) {
        try {
          fs.unlinkSync(tempPath);
        } catch {
          // Ignore cleanup errors
        }
      }
      if ((err.code === 'EBUSY' || err.code === 'EPERM') && i < retries - 1) {
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, delayMs);
        continue;
      }
      throw err;
    }
  }
}

/**
 * Strips all dynamic SEO meta tags, title, and initial state from the raw Vite HTML template,
 * and resets the root element back to clean <div id="root"></div>.
 */
export function prepareCleanTemplate(templateStr) {
  let clean = templateStr;

  clean = clean.replace(/<title>[\s\S]*?<\/title>/gi, '');
  clean = clean.replace(/<meta\s+name=["'](description|keywords|robots|twitter:[^"']+)["'][\s\S]*?>/gi, '');
  clean = clean.replace(/<meta\s+property=["'](og:[^"']+)["'][\s\S]*?>/gi, '');
  clean = clean.replace(/<link\s+rel=["']canonical["'][\s\S]*?>/gi, '');
  clean = clean.replace(/<script id=["'](json-ld-seo-live|__INITIAL_DATA__)["'][\s\S]*?<\/script>/gi, '');
  clean = clean.replace(/<div id="root"[\s\S]*?(?=\s*<\/body>)/i, '<div id="root"></div>');

  return clean;
}

/**
 * Injects head tags and pre-rendered React component markup into the clean template.
 */
export function injectPageIntoTemplate(cleanTemplate, { headInjections, routePath, appHtml }) {
  let pageHtml = cleanTemplate;
  pageHtml = pageHtml.replace('</head>', `  ${headInjections}\n  </head>`);
  pageHtml = pageHtml.replace(
    '<div id="root"></div>',
    `<div id="root" data-prerendered-path="${routePath}">${appHtml}</div>`,
  );
  return pageHtml;
}

/**
 * Builds standard head metadata HTML tags from a route/SEO metadata object and optional initialData.
 * @param {Object} seo
 * @param {Object|null} [initialData=null]
 * @param {string} [defaultOgType='website']
 */
export function buildHeadInjections(seo, initialData = null, defaultOgType = 'website') {
  const ogImage = seo.ogImage || `${CANONICAL_HOST}/og-image.png`;
  const robots = seo.robots || 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';
  const tags = [
    `<title>${escapeHtml(seo.title)}</title>`,
    `<meta name="description" content="${escapeAttr(seo.description)}" />`,
    ...(seo.keywords ? [`<meta name="keywords" content="${escapeAttr(seo.keywords)}" />`] : []),
    `<meta name="robots" content="${escapeAttr(robots)}" />`,
    `<link rel="canonical" href="${escapeAttr(seo.canonical)}" />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta property="og:title" content="${escapeAttr(seo.ogTitle || seo.title)}" />`,
    `<meta property="og:description" content="${escapeAttr(seo.description)}" />`,
    `<meta property="og:url" content="${escapeAttr(seo.canonical)}" />`,
    `<meta property="og:type" content="${escapeAttr(seo.ogType || defaultOgType)}" />`,
    `<meta property="og:site_name" content="MonitorMyHost" />`,
    `<meta property="og:image" content="${escapeAttr(ogImage)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeAttr(seo.twitterTitle || seo.title)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(seo.description)}" />`,
    `<meta name="twitter:image" content="${escapeAttr(ogImage)}" />`,
  ];

  if (seo.structuredData) {
    tags.push(`<script id="json-ld-seo-live" type="application/ld+json">${JSON.stringify(seo.structuredData)}</script>`);
  }

  if (initialData) {
    tags.push(`<script id="__INITIAL_DATA__">window.__INITIAL_DATA__ = ${JSON.stringify(initialData)};</script>`);
  }

  return tags.join('\n    ');
}

/**
 * Generates backward-compatible static HTML redirect markup.
 */
export function makeRedirectHtml(targetUrl, canonicalUrl) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="robots" content="noindex, follow" />
  <meta http-equiv="refresh" content="0; url=${escapeAttr(targetUrl)}" />
  <link rel="canonical" href="${escapeAttr(canonicalUrl)}" />
  <title>Redirecting to ${escapeHtml(targetUrl)}...</title>
  <script>window.location.replace(${JSON.stringify(targetUrl)});</script>
</head>
<body>
  <p>Page moved permanently. Redirecting to <a href="${escapeAttr(targetUrl)}">${escapeHtml(targetUrl)}</a>...</p>
</body>
</html>`;
}

/**
 * Writes both dist/<route>/index.html and dist/<route>.html (or dist/index.html for '/').
 */
export function writeRouteHtmlFiles({ distDir, routePath, pageHtml }) {
  if (routePath === '/') {
    const rootIndex = path.join(distDir, 'index.html');
    safeWriteFileSync(rootIndex, pageHtml);
    return { dirIndexFile: rootIndex, directHtmlFile: null };
  }

  const relativeRoute = routePath.replace(/^\/+/, '');
  const outDir = path.join(distDir, relativeRoute);
  fs.mkdirSync(outDir, { recursive: true });
  const dirIndexFile = path.join(outDir, 'index.html');
  safeWriteFileSync(dirIndexFile, pageHtml);

  const directHtmlFile = path.join(distDir, `${relativeRoute}.html`);
  safeWriteFileSync(directHtmlFile, pageHtml);

  return { dirIndexFile, directHtmlFile };
}

/**
 * Writes legacy /hosting-reviews/:slug redirect HTML files pointing to /reviews/:slug.
 */
export function writeLegacyReviewRedirect({ distDir, slug }) {
  if (!isValidReviewSlug(slug)) return;
  const legacyListDir = path.join(distDir, 'hosting-reviews');
  const legacySlugDir = path.join(legacyListDir, slug);
  fs.mkdirSync(legacySlugDir, { recursive: true });

  const legacyDetailHtml = makeRedirectHtml(`/reviews/${slug}`, `${CANONICAL_HOST}/reviews/${slug}`);
  safeWriteFileSync(path.join(legacySlugDir, 'index.html'), legacyDetailHtml);
  safeWriteFileSync(path.join(legacyListDir, `${slug}.html`), legacyDetailHtml);
}

/**
 * Removes static HTML files and legacy redirects for a review slug (used on delete/unpublish/rename).
 */
export function removeReviewStaticFiles({ distDir, slug }) {
  if (!isValidReviewSlug(slug)) {
    throw new Error(`Refusing to remove files for invalid slug: "${slug}"`);
  }

  const targets = [
    path.join(distDir, 'reviews', slug),
    path.join(distDir, 'reviews', `${slug}.html`),
    path.join(distDir, 'hosting-reviews', slug),
    path.join(distDir, 'hosting-reviews', `${slug}.html`),
  ];

  for (const target of targets) {
    if (fs.existsSync(target)) {
      fs.rmSync(target, { recursive: true, force: true });
    }
  }
}

/**
 * Renders and writes a single hosting review detail page plus its legacy redirect.
 */
export function renderSingleReviewDetail({
  slug,
  review,
  publishedReviews,
  baseCleanTemplate,
  render,
  distDir,
}) {
  if (!isValidReviewSlug(slug)) {
    throw new Error(`Invalid review slug: "${slug}"`);
  }

  const fullReview = { ...(review || {}), slug: review?.slug || slug };
  const reviewPath = `/reviews/${slug}`;
  const moreReviews = (publishedReviews || []).filter((r) => r.slug !== slug).slice(0, 3);

  const initialData = {
    url: reviewPath,
    reviewDetail: fullReview,
    moreReviews,
  };

  const appHtml = render(reviewPath, initialData);
  if (appHtml.includes('animate-pulse') && appHtml.includes('h-10 w-2/3 rounded-xl')) {
    console.warn(`[prerender] WARNING: Render for ${reviewPath} returned loading skeleton instead of full review markup.`);
  }

  const seo = buildReviewDetailMetadata(fullReview, slug);
  const headInjections = buildHeadInjections(seo, initialData, 'article');
  const pageHtml = injectPageIntoTemplate(baseCleanTemplate, {
    headInjections,
    routePath: reviewPath,
    appHtml,
  });

  const files = writeRouteHtmlFiles({ distDir, routePath: reviewPath, pageHtml });
  writeLegacyReviewRedirect({ distDir, slug });

  return {
    reviewPath,
    pageHtml,
    files,
    sitemapEntry: {
      canonical: seo.canonical,
      changefreq: 'weekly',
      priority: 0.8,
    },
  };
}

/**
 * Re-renders the /reviews list page and updates dist/sitemap.xml from the current published reviews.
 */
export function renderReviewsListAndSitemap({
  publishedReviews,
  reviewsPagination,
  baseCleanTemplate,
  render,
  distDir,
}) {
  const reviewsRoute = PUBLIC_ROUTES.find((r) => r.path === '/reviews');
  if (!reviewsRoute) {
    throw new Error('Could not find /reviews route definition in PUBLIC_ROUTES');
  }

  const listInitialData = {
    url: '/reviews',
    reviewsList: {
      reviews: publishedReviews,
      pagination: reviewsPagination,
    },
  };

  const listHtml = render('/reviews', listInitialData);
  const headInjections = buildHeadInjections(reviewsRoute, listInitialData, 'website');
  const pageHtml = injectPageIntoTemplate(baseCleanTemplate, {
    headInjections,
    routePath: '/reviews',
    appHtml: listHtml,
  });

  writeRouteHtmlFiles({ distDir, routePath: '/reviews', pageHtml });

  const dynamicReviewRoutes = (publishedReviews || [])
    .filter((rev) => isValidReviewSlug(rev.slug))
    .map((rev) => ({
      canonical: `${CANONICAL_HOST}/reviews/${rev.slug}`,
      changefreq: 'weekly',
      priority: 0.8,
    }));

  safeWriteFileSync(path.join(distDir, 'sitemap.xml'), generateSitemapXml(dynamicReviewRoutes));
}
