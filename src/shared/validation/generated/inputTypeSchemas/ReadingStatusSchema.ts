import { z } from 'zod';

export const ReadingStatusSchema = z.enum(['NONE','READING','PAUSED','PARTIALLY_READ','COMPLETED']);

export type ReadingStatusType = `${z.infer<typeof ReadingStatusSchema>}`

export default ReadingStatusSchema;
