import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { Buffer } from 'node:buffer';
import { pathToFileURL } from 'node:url';
import { fetchPublishedReviews, fetchReviewBySlug } from '../src/data/seedReviews.js';
import {
  isValidReviewSlug,
  prepareCleanTemplate,
  renderSingleReviewDetail,
  renderReviewsListAndSitemap,
  removeReviewStaticFiles,
} from './prerender-helpers.js';

const VALID_ACTIONS = new Set(['publish', 'update', 'unpublish', 'delete']);

/**
 * Resolves the clean HTML base template, preferring dist/index.base.html,
 * then dist-ssr/index.base.html, and finally dist/index.html as last resort.
 */
function loadCleanBaseTemplate(frontendDir, distDir) {
  const candidates = [
    path.join(distDir, 'index.base.html'),
    path.join(frontendDir, 'dist-ssr', 'index.base.html'),
    path.join(distDir, 'index.html'),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      const raw = fs.readFileSync(candidate, 'utf-8');
      return prepareCleanTemplate(raw);
    }
  }

  throw new Error(
    `Base HTML template not found. Checked: ${candidates.join(', ')}. Run "npm run build" first.`,
  );
}

/**
 * Dynamically prerenders or removes a single hosting review page, updates the /reviews
 * listing page, and refreshes sitemap.xml.
 *
 * @param {string} slug
 * @param {'publish'|'update'|'unpublish'|'delete'} [action='publish']
 * @param {{ oldSlug?: string, frontendDir?: string, distDir?: string }} [options]
 */
export async function prerenderReviewBySlug(slug, action = 'publish', options = {}) {
  if (!isValidReviewSlug(slug)) {
    throw new Error(`Invalid review slug: "${slug}"`);
  }
  if (!VALID_ACTIONS.has(action)) {
    throw new Error(`Invalid prerender action: "${action}"`);
  }

  const frontendDir = path.resolve(
    options.frontendDir || process.env.FRONTEND_DIR || path.resolve(import.meta.dirname, '..'),
  );
  const distDir = path.resolve(
    options.distDir || process.env.FRONTEND_DIST_DIR || path.join(frontendDir, 'dist'),
  );
  const ssrEntryPath = path.join(frontendDir, 'dist-ssr', 'entry-server.js');

  if (!fs.existsSync(ssrEntryPath)) {
    throw new Error(`SSR bundle missing at ${ssrEntryPath}. Run "npm run build" first.`);
  }
  if (!fs.existsSync(distDir)) {
    throw new Error(`Frontend dist directory missing at ${distDir}. Run "npm run build" first.`);
  }

  const baseCleanTemplate = loadCleanBaseTemplate(frontendDir, distDir);
  const { render } = await import(`${pathToFileURL(ssrEntryPath).href}?t=${Date.now()}`);

  const oldSlug = options.oldSlug;
  if (oldSlug && oldSlug !== slug && isValidReviewSlug(oldSlug)) {
    console.log(`[prerender-review] Removing stale static files for renamed slug "${oldSlug}"...`);
    removeReviewStaticFiles({ distDir, slug: oldSlug });
  }

  if (action === 'delete' || action === 'unpublish') {
    console.log(`[prerender-review] Removing static files for /reviews/${slug} (${action})...`);
    removeReviewStaticFiles({ distDir, slug });

    const { data: publishedReviews, pagination: reviewsPagination } = await fetchPublishedReviews(5000, {
      bustCache: true,
      allowEmpty: true,
    });
    const filteredReviews = publishedReviews.filter((r) => r.slug !== slug);

    renderReviewsListAndSitemap({
      publishedReviews: filteredReviews,
      reviewsPagination,
      baseCleanTemplate,
      render,
      distDir,
    });

    console.log(`[prerender-review] Removed /reviews/${slug} and updated /reviews + sitemap.xml.`);
    return { action, slug, removed: true };
  }

  // Action: publish | update
  console.log(`[prerender-review] Fetching fresh review data for "${slug}" (${action})...`);
  const [detailRes, listRes] = await Promise.all([
    fetchReviewBySlug(slug, 5000, { bustCache: true }),
    fetchPublishedReviews(5000, { bustCache: true, allowEmpty: true }),
  ]);

  const review = detailRes?.data;
  if (!review) {
    throw new Error(`Published review "${slug}" not found from API.`);
  }

  const publishedReviews = listRes.data || [];
  const reviewsPagination = listRes.pagination;

  const result = renderSingleReviewDetail({
    slug,
    review,
    publishedReviews,
    baseCleanTemplate,
    render,
    distDir,
  });

  renderReviewsListAndSitemap({
    publishedReviews,
    reviewsPagination,
    baseCleanTemplate,
    render,
    distDir,
  });

  const sizeKb = (Buffer.byteLength(result.pageHtml, 'utf-8') / 1024).toFixed(2);
  console.log(
    `[prerender-review] Generated ${result.reviewPath} (${sizeKb} kB) and updated /reviews + sitemap.xml.`,
  );

  return { action, slug, sizeKb, reviewPath: result.reviewPath };
}

function parseCliArgs(argv) {
  const args = argv.slice(2);
  const slug = args[0];
  const action = args[1] && !args[1].startsWith('--') ? args[1] : 'publish';
  const options = {};

  for (const arg of args) {
    if (arg.startsWith('--old-slug=')) {
      options.oldSlug = arg.slice('--old-slug='.length).trim();
    } else if (arg.startsWith('--frontend-dir=')) {
      options.frontendDir = arg.slice('--frontend-dir='.length).trim();
    } else if (arg.startsWith('--dist-dir=')) {
      options.distDir = arg.slice('--dist-dir='.length).trim();
    }
  }

  return { slug, action, options };
}

// Run when invoked directly from CLI or child_process.fork
const isMainModule =
  typeof process !== 'undefined' &&
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(import.meta.filename);

if (isMainModule) {
  const { slug, action, options } = parseCliArgs(process.argv);
  if (!slug) {
    console.error('Usage: node scripts/prerender-review.js <slug> [publish|update|unpublish|delete] [--old-slug=...]');
    process.exit(1);
  }

  prerenderReviewBySlug(slug, action, options)
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[prerender-review] FAILED:', err);
      process.exit(1);
    });
}
