#!/usr/bin/env node
/**
 * Check which domains are pending review and optionally update existing APPROVED domains
 * Run with: node scripts/check-pending-domains.js
 */

import { PrismaClient } from '@prisma/client';

const db = new PrismaClient();

async function main() {
  console.log('Checking domain statuses...\n');

  // Get all domains
  const allDomains = await db.domain.findMany({
    orderBy: { createdAt: 'desc' }
  });

  console.log(`Total domains: ${allDomains.length}\n`);

  // Group by status
  const byStatus = {
    APPROVED: allDomains.filter(d => d.status === 'APPROVED'),
    PENDING: allDomains.filter(d => d.status === 'PENDING'),
    DENIED: allDomains.filter(d => d.status === 'DENIED')
  };

  console.log('=== Domain Status Summary ===');
  console.log(`APPROVED: ${byStatus.APPROVED.length}`);
  console.log(`PENDING: ${byStatus.PENDING.length}`);
  console.log(`DENIED: ${byStatus.DENIED.length}\n`);

  if (byStatus.PENDING.length > 0) {
    console.log('=== Pending Domains ===');
    byStatus.PENDING.forEach(d => {
      console.log(`- ${d.name} (${d.type}) - Created: ${d.createdAt.toISOString()}`);
    });
    console.log('');
  }

  if (byStatus.APPROVED.length > 0) {
    console.log('=== Approved Domains ===');
    byStatus.APPROVED.forEach(d => {
      console.log(`- ${d.name} (${d.type}) - Created: ${d.createdAt.toISOString()}`);
    });
    console.log('');
  }

  console.log('\nNote: ISBN-based domains (BOOK_SELLER, BOOK_PLATFORM) should be APPROVED.');
  console.log('URL-based domains (GENERAL) should be PENDING unless manually approved by admin.');
}

main()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });

