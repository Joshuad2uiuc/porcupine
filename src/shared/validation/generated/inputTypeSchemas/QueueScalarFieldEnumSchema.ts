import { z } from 'zod';

export const QueueScalarFieldEnumSchema = z.enum(['id','userId','createdAt','updatedAt','deletedAt']);

export default QueueScalarFieldEnumSchema;
