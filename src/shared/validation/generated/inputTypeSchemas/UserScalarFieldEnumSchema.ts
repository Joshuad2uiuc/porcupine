import { z } from 'zod';

export const UserScalarFieldEnumSchema = z.enum(['id','email','name','handle','passwordHash','role','createdAt','deletedAt','failedLoginAttempts','lastFailedLoginAt','lockedUntil']);

export default UserScalarFieldEnumSchema;
