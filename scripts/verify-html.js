import fs from 'node:fs';
import process from 'node:process';

const pages = [
  'dist/index.html',
  'dist/ttfb-test/index.html',
  'dist/fullsite-report/index.html',
  'dist/dns-checker/index.html',
  'dist/redirection-checker/index.html',
  'dist/whois-lookup/index.html',
  'dist/uptime-monitor/index.html',
  'dist/about/index.html',
  'dist/contact/index.html',
  'dist/privacy/index.html',
  'dist/terms/index.html',
  'dist/reviews/index.html',
  'dist/404.html',
];

console.log('\n=== PRE-RENDERED RAW HTML AUDIT ===\n');

let hasError = false;

for (const p of pages) {
  if (!fs.existsSync(p)) {
    console.error(`MISSING FILE: ${p}`);
    hasError = true;
    continue;
  }
  const content = fs.readFileSync(p, 'utf-8');
  const titleMatch = content.match(/<title>([^<]+)<\/title>/i);
  const descMatch = content.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i);
  const robotsMatch = content.match(/<meta\s+name=["']robots["']\s+content=["']([^"']*)["']/i);
  const h1Matches = content.match(/<h1[^>]*>[\s\S]*?<\/h1>/gi) || [];
  const h1Match = h1Matches[0];
  const canonicalMatch = content.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i);
  const ldJsonMatch = content.match(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/i);
  const cleanH1 = h1Match ? h1Match.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() : 'NONE';
  const hasFaq = content.includes('Frequently Asked Questions');
  const hasUndefined = content.includes('content="undefined"');

  console.log(`FILE: ${p}`);
  console.log(`  TITLE:       ${titleMatch ? titleMatch[1] : 'NONE'}`);
  console.log(`  DESCRIPTION: ${descMatch ? descMatch[1] : 'NONE'}`);
  console.log(`  ROBOTS:      ${robotsMatch ? robotsMatch[1] : 'NONE'}`);
  console.log(`  H1 (${h1Matches.length}):      ${cleanH1}`);
  console.log(`  CANONICAL:   ${canonicalMatch ? canonicalMatch[1] : 'NONE'}`);
  console.log(`  HAS LD+JSON: ${Boolean(ldJsonMatch)}`);
  if (ldJsonMatch) {
    try {
      const json = JSON.parse(ldJsonMatch[1]);
      const types = Array.isArray(json) ? json.map((x) => x['@type']) : [json['@type']];
      const hasFakeAgg = JSON.stringify(json).includes('aggregateRating');
      console.log(`  SCHEMA TYPE: ${types.join(', ')}${hasFakeAgg ? ' [WARNING: aggregateRating]' : ''}`);
    } catch (e) {
      console.log(`  SCHEMA PARSE ERROR: ${e.message}`);
      hasError = true;
    }
  }
  console.log(`  HAS VISIBLE FAQS: ${hasFaq}`);
  if (hasUndefined) {
    console.error('  ERROR: Found content="undefined"');
    hasError = true;
  }
  if (h1Matches.length !== 1) {
    console.error(`  WARNING: Expected 1 H1, found ${h1Matches.length}`);
  }
  console.log('');
}

if (hasError) process.exit(1);
