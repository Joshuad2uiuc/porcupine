import { z } from 'zod';

export const UserContentStatusScalarFieldEnumSchema = z.enum(['id','userId','contentId','status','progress','startedAt','completedAt','createdAt','updatedAt']);

export default UserContentStatusScalarFieldEnumSchema;
