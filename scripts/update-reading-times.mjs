#!/usr/bin/env node
/**
 * Script to update reading times for existing articles in the database
 * This re-extracts metadata for articles that have null reading times
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function updateReadingTimes() {
  console.log('🔍 Finding articles without reading times...\n');

  // Find all articles (not books) with null reading time
  const articlesWithoutReadingTime = await prisma.content.findMany({
    where: {
      type: { in: ['ARTICLE', 'ESSAY', 'BLOG', 'PAPER', 'MAGAZINE', 'NEWSPAPER'] },
      readingTime: null,
      url: { not: null }
    },
    select: {
      id: true,
      title: true,
      url: true,
      type: true
    },
    take: 10 // Process first 10 to avoid rate limiting
  });

  console.log(`Found ${articlesWithoutReadingTime.length} articles without reading times\n`);

  if (articlesWithoutReadingTime.length === 0) {
    console.log('✅ All articles already have reading times!');
    await prisma.$disconnect();
    return;
  }

  // Import the metadata extractor
  const { extractUrlMetadata } = await import('../src/shared/utils/metadataExtractor.ts');

  let updated = 0;
  let failed = 0;

  for (const article of articlesWithoutReadingTime) {
    try {
      console.log(`Processing: ${article.title.substring(0, 60)}...`);

      if (!article.url) {
        console.log('  ⚠️  No URL, skipping\n');
        continue;
      }

      // Re-extract metadata
      const metadata = await extractUrlMetadata(article.url);

      if (metadata && metadata.readingTime) {
        await prisma.content.update({
          where: { id: article.id },
          data: { readingTime: metadata.readingTime }
        });
        console.log(`  ✅ Updated: ${metadata.readingTime} minutes\n`);
        updated++;
      } else {
        console.log('  ⚠️  Could not extract reading time\n');
        failed++;
      }

      // Rate limiting - wait 1 second between requests
      await new Promise(resolve => setTimeout(resolve, 1000));

    } catch (error) {
      console.log(`  ❌ Error: ${error.message}\n`);
      failed++;
    }
  }

  console.log('\n' + '='.repeat(50));
  console.log(`✅ Updated: ${updated} articles`);
  console.log(`❌ Failed: ${failed} articles`);
  console.log('='.repeat(50));

  await prisma.$disconnect();
}

updateReadingTimes().catch(console.error);

