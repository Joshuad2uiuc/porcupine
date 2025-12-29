import { z } from 'zod';

export const DomainScalarFieldEnumSchema = z.enum(['id','name','createdAt','updatedAt','type','status','isBlocked','blockedAt','blockedBy','blockReason']);

export default DomainScalarFieldEnumSchema;
