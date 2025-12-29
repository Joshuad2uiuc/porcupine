import { z } from 'zod';

export const MagicLinkTokenScalarFieldEnumSchema = z.enum(['id','email','tokenHash','createdAt','expiresAt','usedAt']);

export default MagicLinkTokenScalarFieldEnumSchema;
