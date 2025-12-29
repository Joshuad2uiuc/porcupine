import { z } from 'zod';

export const ListScalarFieldEnumSchema = z.enum(['id','userId','name','isPublic','createdAt','updatedAt','deletedAt']);

export default ListScalarFieldEnumSchema;
