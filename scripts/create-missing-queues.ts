/**
 * Migration Script: Create Queues for Existing Users
 *
 * Creates a queue for any user that doesn't have one.
 * Safe to run multiple times - only creates missing queues.
 */

import { PrismaClient } from '@prisma/client';

const db = new PrismaClient();

async function createMissingQueues() {
  console.log('🔍 Checking for users without queues...\n');

  // Find all users
  const users = await db.user.findMany({
    include: {
      queues: true
    }
  });

  console.log(`Found ${users.length} total users\n`);

  // Filter users without queues
  const usersWithoutQueues = users.filter(user => user.queues.length === 0);

  if (usersWithoutQueues.length === 0) {
    console.log('✅ All users already have queues!\n');
    return;
  }

  console.log(`⚠️  Found ${usersWithoutQueues.length} users without queues:\n`);
  usersWithoutQueues.forEach(user => {
    console.log(`   - ${user.name} (${user.email})`);
  });

  console.log('\n🔧 Creating missing queues...\n');

  // Create queues for users who don't have one
  let created = 0;
  for (const user of usersWithoutQueues) {
    await db.queue.create({
      data: {
        userId: user.id
      }
    });
    console.log(`   ✓ Created queue for ${user.name}`);
    created++;
  }

  console.log(`\n✅ Successfully created ${created} queues!\n`);
}

// Run the migration
createMissingQueues()
  .then(() => {
    console.log('Migration complete!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  })
  .finally(() => {
    db.$disconnect();
  });
