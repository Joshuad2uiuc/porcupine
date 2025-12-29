#!/usr/bin/env tsx

/**
 * Cleanup script for expired authentication tokens
 * Removes expired password reset tokens, magic link tokens, invite tokens, and sessions
 * 
 * Usage:
 *   npm run cleanup-tokens
 *   
 * Can be run as a cron job for regular cleanup:
 *   0 2 * * * cd /path/to/app && npm run cleanup-tokens
 */

import { PrismaClient } from '@prisma/client';

const db = new PrismaClient();

async function cleanupExpiredTokens() {
  console.log('🧹 Starting cleanup of expired tokens...');
  
  try {
    const now = new Date();
    
    // Cleanup expired password reset tokens
    console.log('📧 Cleaning up expired password reset tokens...');
    const passwordResetResult = await db.passwordResetToken.deleteMany({
      where: {
        OR: [
          { expiresAt: { lt: now } },
          { usedAt: { not: null } }
        ]
      }
    });
    console.log(`   Removed ${passwordResetResult.count} expired password reset tokens`);
    
    // Cleanup expired magic link tokens
    console.log('✨ Cleaning up expired magic link tokens...');
    const magicLinkResult = await db.magicLinkToken.deleteMany({
      where: {
        OR: [
          { expiresAt: { lt: now } },
          { usedAt: { not: null } }
        ]
      }
    });
    console.log(`   Removed ${magicLinkResult.count} expired magic link tokens`);
    
    // Cleanup expired invite tokens
    console.log('📮 Cleaning up expired invite tokens...');
    const inviteResult = await db.inviteToken.deleteMany({
      where: {
        OR: [
          { expiresAt: { lt: now } },
          { usedAt: { not: null } }
        ]
      }
    });
    console.log(`   Removed ${inviteResult.count} expired invite tokens`);
    
    // Cleanup expired sessions
    console.log('🔐 Cleaning up expired sessions...');
    const sessionResult = await db.session.deleteMany({
      where: {
        expiresAt: { lt: now }
      }
    });
    console.log(`   Removed ${sessionResult.count} expired sessions`);
    
    // Get statistics on remaining tokens
    const stats = await Promise.all([
      db.passwordResetToken.count({ where: { usedAt: null, expiresAt: { gt: now } } }),
      db.magicLinkToken.count({ where: { usedAt: null, expiresAt: { gt: now } } }),
      db.inviteToken.count({ where: { usedAt: null, expiresAt: { gt: now } } }),
      db.session.count({ where: { expiresAt: { gt: now } } })
    ]);
    
    console.log('\n📊 Current active tokens:');
    console.log(`   Password reset tokens: ${stats[0]}`);
    console.log(`   Magic link tokens: ${stats[1]}`);
    console.log(`   Invite tokens: ${stats[2]}`);
    console.log(`   Active sessions: ${stats[3]}`);
    
    console.log('\n✅ Token cleanup completed successfully!');
    
  } catch (error) {
    console.error('❌ Error during token cleanup:', error);
    process.exit(1);
  } finally {
    await db.$disconnect();
  }
}

// Run cleanup if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  cleanupExpiredTokens();
}

export { cleanupExpiredTokens };