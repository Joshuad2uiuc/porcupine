import { z } from 'zod';

export const LibraryItemScalarFieldEnumSchema = z.enum(['id','userId','contentId','addedAt','updatedAt']);

export default LibraryItemScalarFieldEnumSchema;
