#!/usr/bin/env node

/**
 * Bootstrap script to automatically set admin user from ADMIN_EMAIL env var
 * This runs on startup to ensure the admin user exists
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function bootstrapAdmin() {
  const adminEmail = process.env.ADMIN_EMAIL;

  // Validate required environment variable
  if (!adminEmail) {
    console.log('Bootstrap: ADMIN_EMAIL environment variable not set. Skipping admin bootstrap.');
    await prisma.$disconnect();
    return;
  }

  console.log('Bootstrap: Checking for admin user...');

  // Check if user exists
  const user = await prisma.user.findUnique({
    where: { email: adminEmail },
    select: { id: true, email: true, name: true, handle: true, role: true }
  });

  if (!user) {
    console.log(`Bootstrap: User ${adminEmail} not found. Admin will be set when user registers.`);
    await prisma.$disconnect();
    return;
  }

  console.log('Bootstrap: Found user:', {
    email: user.email,
    handle: user.handle,
    name: user.name,
    role: user.role
  });

  if (user.role === 'ADMIN') {
    console.log('Bootstrap: User is already an ADMIN');
    await prisma.$disconnect();
    return;
  }

  // Update user to ADMIN role
  const updatedUser = await prisma.user.update({
    where: { email: adminEmail },
    data: { role: 'ADMIN' },
    select: { id: true, email: true, name: true, handle: true, role: true }
  });

  console.log('Bootstrap: Successfully updated user to ADMIN:', {
    email: updatedUser.email,
    handle: updatedUser.handle,
    name: updatedUser.name,
    role: updatedUser.role
  });

  await prisma.$disconnect();
}

// Run the bootstrap
bootstrapAdmin();
