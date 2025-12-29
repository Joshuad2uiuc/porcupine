import { z } from 'zod';

export const SessionScalarFieldEnumSchema = z.enum(['id','userId','createdAt','expiresAt']);

export default SessionScalarFieldEnumSchema;
