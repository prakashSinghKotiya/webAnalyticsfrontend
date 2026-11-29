import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { Buffer } from 'node:buffer';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';
import { PUBLIC_ROUTES, generateSitemapXml, generateRobotsTxt, CANONICAL_HOST } from '../src/seo/routes.js';
import { fetchPublishedReviews, fetchReviewBySlug } from '../src/data/seedReviews.js';
import {
  prepareCleanTemplate,
  injectPageIntoTemplate,
  buildHeadInjections,
  makeRedirectHtml,
  writeRouteHtmlFiles,
  renderSingleReviewDetail,
  safeWriteFileSync,
} from './prerender-helpers.js';

async function prerender() {
  console.log('[prerender] Starting MonitorMyHost static prerendering pipeline...');

  const distDir = path.resolve('dist');
  const ssrDir = path.resolve('dist-ssr');
  const templatePath = path.join(distDir, 'index.html');
  const baseTemplatePath = path.join(distDir, 'index.base.html');

  if (!fs.existsSync(templatePath) && !fs.existsSync(baseTemplatePath)) {
    throw new Error('dist/index.html not found. Ensure "vite build" runs before prerender.');
  }

  // Preserve pristine Vite template before any prerendered route modifies dist/index.html
  if (!fs.existsSync(baseTemplatePath) && fs.existsSync(templatePath)) {
    const initialContent = fs.readFileSync(templatePath, 'utf-8');
    if (!initialContent.includes('data-prerendered-path=')) {
      fs.writeFileSync(baseTemplatePath, initialContent, 'utf-8');
    }
  }

  const rawTemplate = fs.existsSync(baseTemplatePath)
    ? fs.readFileSync(baseTemplatePath, 'utf-8')
    : fs.readFileSync(templatePath, 'utf-8');

  const baseCleanTemplate = prepareCleanTemplate(rawTemplate);

  // Step 1: Pre-fetch review data (with localhost -> production -> seed fallback)
  console.log('[prerender] Fetching published reviews data for prerendering...');
  const { data: publishedReviews, pagination: reviewsPagination, source: reviewsSource } = await fetchPublishedReviews();
  console.log(`[prerender] Loaded ${publishedReviews.length} published reviews (source: ${reviewsSource}).`);

  // Step 2: Compile SSR bundle using Vite
  console.log('[prerender] Compiling SSR bundle with Vite...');
  await build({
    build: {
      ssr: 'src/prerender/entry-server.jsx',
      outDir: 'dist-ssr',
      emptyOutDir: true,
      logLevel: 'warn',
    },
  });

  // Also preserve a copy of index.base.html inside dist-ssr/ so separate dist/ deployments
  // still have the pristine template alongside the SSR bundle.
  safeWriteFileSync(path.join(ssrDir, 'index.base.html'), rawTemplate);

  const ssrEntryPath = path.join(ssrDir, 'entry-server.js');
  const { render } = await import(`${pathToFileURL(ssrEntryPath).href}?t=${Date.now()}`);

  // Step 3: Prerender each of the canonical public routes
  console.log(`[prerender] Generating ${PUBLIC_ROUTES.length} canonical public pages...`);
  for (const route of PUBLIC_ROUTES) {
    console.log(`[prerender] -> Prerendering ${route.path}...`);

    let initialData = null;
    if (route.path === '/reviews') {
      initialData = {
        url: '/reviews',
        reviewsList: {
          reviews: publishedReviews,
          pagination: reviewsPagination,
        },
      };
    }

    const appHtml = render(route.path, initialData);
    const headInjections = buildHeadInjections(route, initialData, 'website');
    const pageHtml = injectPageIntoTemplate(baseCleanTemplate, {
      headInjections,
      routePath: route.path,
      appHtml,
    });

    const { dirIndexFile, directHtmlFile } = writeRouteHtmlFiles({
      distDir,
      routePath: route.path,
      pageHtml,
    });
    const sizeKb = (Buffer.byteLength(pageHtml, 'utf-8') / 1024).toFixed(2);
    if (directHtmlFile) {
      console.log(
        `[prerender]    Generated ${path.relative(process.cwd(), dirIndexFile)} & ${path.relative(process.cwd(), directHtmlFile)} (${sizeKb} kB)`,
      );
    } else {
      console.log(`[prerender]    Generated ${path.relative(process.cwd(), dirIndexFile)} (${sizeKb} kB)`);
    }
  }

  // Step 4: Prerender 404 page for cPanel ErrorDocument 404
  console.log('[prerender] -> Prerendering 404.html...');
  const notFoundHtml = render('/404');
  const notFoundHead = [
    '<title>404 — Page Not Found | MonitorMyHost</title>',
    '<meta name="description" content="The page you requested could not be found." />',
    '<meta name="robots" content="noindex, nofollow" />',
  ].join('\n    ');

  const notFoundPage = injectPageIntoTemplate(baseCleanTemplate, {
    headInjections: notFoundHead,
    routePath: '/404',
    appHtml: notFoundHtml,
  });
  safeWriteFileSync(path.join(distDir, '404.html'), notFoundPage);
  console.log('[prerender]    Generated dist/404.html');

  // Step 5: Prerender dynamic review detail pages (/reviews/:slug)
  const dynamicReviewRoutes = [];
  console.log(`[prerender] Prerendering ${publishedReviews.length} individual hosting review detail pages...`);
  for (const rev of publishedReviews) {
    if (!rev.slug) continue;
    const reviewPath = `/reviews/${rev.slug}`;
    console.log(`[prerender] -> Prerendering dynamic review ${reviewPath}...`);

    const detailRes = await fetchReviewBySlug(rev.slug);
    const fullReview = detailRes?.data || rev;

    const result = renderSingleReviewDetail({
      slug: rev.slug,
      review: fullReview,
      publishedReviews,
      baseCleanTemplate,
      render,
      distDir,
    });

    const sizeKb = (Buffer.byteLength(result.pageHtml, 'utf-8') / 1024).toFixed(2);
    console.log(
      `[prerender]    Generated ${path.relative(process.cwd(), result.files.dirIndexFile)} & ${path.relative(process.cwd(), result.files.directHtmlFile)} (${sizeKb} kB)`,
    );

    dynamicReviewRoutes.push(result.sitemapEntry);
  }

  // Step 5.5: Generate backward-compatible static redirect HTML page for /hosting-reviews list
  console.log('[prerender] Generating backward-compatible static redirect HTML files for legacy /hosting-reviews routes...');
  const legacyListDir = path.join(distDir, 'hosting-reviews');
  fs.mkdirSync(legacyListDir, { recursive: true });
  const legacyListHtml = makeRedirectHtml('/reviews', `${CANONICAL_HOST}/reviews`);
  safeWriteFileSync(path.join(legacyListDir, 'index.html'), legacyListHtml);
  safeWriteFileSync(path.join(distDir, 'hosting-reviews.html'), legacyListHtml);
  console.log('[prerender]    Generated backward-compatible static redirect files in dist/hosting-reviews/');

  // Step 6: Generate Sitemap and Robots
  console.log('[prerender] Generating sitemap.xml and robots.txt...');
  safeWriteFileSync(path.join(distDir, 'sitemap.xml'), generateSitemapXml(dynamicReviewRoutes));
  safeWriteFileSync(path.join(distDir, 'robots.txt'), generateRobotsTxt());
  console.log('[prerender]    Generated dist/sitemap.xml and dist/robots.txt');

  // Step 7: Retain dist-ssr/ and dist/index.base.html for on-demand dynamic prerendering
  console.log('[prerender] Retained dist-ssr/ and dist/index.base.html for on-demand review prerendering.');
  console.log('[prerender] Static prerendering complete successfully!');
}

prerender().catch((err) => {
  console.error('[prerender] FAILED:', err);
  process.exit(1);
});
