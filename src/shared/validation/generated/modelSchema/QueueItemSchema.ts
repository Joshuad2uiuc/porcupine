import { z } from 'zod';

/////////////////////////////////////////
// QUEUE ITEM SCHEMA
/////////////////////////////////////////

export const QueueItemSchema = z.object({
  id: z.number(),
  queueId: z.string(),
  contentId: z.string(),
  position: z.string(),
  addedAt: z.coerce.date(),
})

export type QueueItem = z.infer<typeof QueueItemSchema>

/////////////////////////////////////////
// QUEUE ITEM PARTIAL SCHEMA
/////////////////////////////////////////

export const QueueItemPartialSchema = QueueItemSchema.partial()

export type QueueItemPartial = z.infer<typeof QueueItemPartialSchema>

/////////////////////////////////////////
// QUEUE ITEM OPTIONAL DEFAULTS SCHEMA
/////////////////////////////////////////

export const QueueItemOptionalDefaultsSchema = QueueItemSchema.merge(z.object({
  id: z.number().optional(),
  addedAt: z.coerce.date().optional(),
}))

export type QueueItemOptionalDefaults = z.infer<typeof QueueItemOptionalDefaultsSchema>

export default QueueItemSchema;
