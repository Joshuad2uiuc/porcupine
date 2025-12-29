import { z } from 'zod';

export const ActionTypeSchema = z.enum(['QUEUED','READ','READING','WROTE','PUBLISHED','BOUGHT']);

export type ActionTypeType = `${z.infer<typeof ActionTypeSchema>}`

export default ActionTypeSchema;
