#!/usr/bin/env node
/**
 * Delete a domain by name for testing
 * Run with: node scripts/delete-domain.js <domain-name>
 */

import { PrismaClient } from '@prisma/client';

const db = new PrismaClient();

async function main() {
  const domainName = process.argv[2];

  if (!domainName) {
    console.error('Usage: node scripts/delete-domain.js <domain-name>');
    process.exit(1);
  }

  console.log(`Deleting domain: ${domainName}`);

  const result = await db.domain.delete({
    where: { name: domainName }
  });

  console.log(`Deleted: ${result.name} (${result.type}, ${result.status})`);
}

main()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });

