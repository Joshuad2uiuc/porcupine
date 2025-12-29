import { z } from 'zod';

export const PasswordResetTokenScalarFieldEnumSchema = z.enum(['id','email','userId','tokenHash','createdAt','expiresAt','usedAt']);

export default PasswordResetTokenScalarFieldEnumSchema;
