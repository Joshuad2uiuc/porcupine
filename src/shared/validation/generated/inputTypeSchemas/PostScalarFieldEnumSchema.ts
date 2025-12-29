import { z } from 'zod';

export const PostScalarFieldEnumSchema = z.enum(['id','userId','contentId','actionType','createdAt','updatedAt']);

export default PostScalarFieldEnumSchema;
