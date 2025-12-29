/**
 * Application Bootstrap Module
 *
 * Provides functionality to bootstrap the application with required data,
 * including creating the first admin user if none exists.
 */


import { hashPassword } from './auth';
import { db } from './db';

interface BootstrapConfig {
  adminEmail?: string
  adminPassword?: string
  adminName?: string
  adminHandle?: string
}

/**
 * Check if the application needs bootstrapping
 * Returns true if no admin users exist
 */
export async function checkNeedsBootstrap(): Promise<boolean> {
  const adminCount = await db.user.count({
    where: { role: 'ADMIN' }
  });
  return adminCount === 0;
}

/**
 * Bootstrap admin user if no admin users exist
 * This is designed to run automatically on application startup in production
 */
export async function bootstrapAdminUser(config: BootstrapConfig = {}) {
  // Check if any admin users exist
  const adminCount = await db.user.count({
    where: { role: 'ADMIN' }
  });

  if (adminCount > 0) {
    // Admin users already exist, no bootstrap needed
    return { created: false, message: `${adminCount} admin user(s) already exist` };
  }

  // Get admin details from config or environment variables
  const adminEmail = config.adminEmail ?? process.env.ADMIN_EMAIL;
  const adminPassword = config.adminPassword ?? process.env.ADMIN_PASSWORD;
  const configOrEnvName = config.adminName ?? process.env.ADMIN_NAME;
  const configOrEnvHandle = config.adminHandle ?? process.env.ADMIN_HANDLE;
  const adminName = configOrEnvName ?? 'Admin';
  const adminHandle = configOrEnvHandle ?? 'admin';

  // Validate required environment variables
  if (!adminEmail) {
    return { created: false, message: 'Bootstrap failed: ADMIN_EMAIL environment variable is required' };
  }
  if (!adminPassword) {
    return { created: false, message: 'Bootstrap failed: ADMIN_PASSWORD environment variable is required' };
  }

  // Check if user with this email or handle already exists
  const existingUser = await db.user.findFirst({
    where: {
      OR: [
        { email: adminEmail },
        { handle: adminHandle }
      ]
    }
  });

  if (existingUser) {
    // Update existing user to admin role
    const updatedUser = await db.user.update({
      where: { id: existingUser.id },
      data: { role: 'ADMIN' }
    });

    return {
      created: false,
      updated: true,
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        name: updatedUser.name,
        handle: updatedUser.handle,
        role: updatedUser.role
      },
      message: 'Existing user promoted to admin'
    };
  }

  // Hash the password
  const passwordHash = await hashPassword(adminPassword);

  // Create the admin user
  const adminUser = await db.user.create({
    data: {
      email: adminEmail,
      passwordHash,
      name: adminName,
      handle: adminHandle,
      role: 'ADMIN'
    }
  });

  // Create queue for the admin user
  await db.queue.create({
    data: {
      userId: adminUser.id
    }
  });

  return {
    created: true,
    user: {
      id: adminUser.id,
      email: adminUser.email,
      name: adminUser.name,
      handle: adminUser.handle,
      role: adminUser.role
    },
    message: 'Bootstrap admin user created successfully'
  };
}
