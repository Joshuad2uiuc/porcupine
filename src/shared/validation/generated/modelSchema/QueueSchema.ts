import { z } from 'zod';

/////////////////////////////////////////
// QUEUE SCHEMA
/////////////////////////////////////////

export const QueueSchema = z.object({
  id: z.string(),
  userId: z.string(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  deletedAt: z.coerce.date().nullable(),
})

export type Queue = z.infer<typeof QueueSchema>

/////////////////////////////////////////
// QUEUE PARTIAL SCHEMA
/////////////////////////////////////////

export const QueuePartialSchema = QueueSchema.partial()

export type QueuePartial = z.infer<typeof QueuePartialSchema>

/////////////////////////////////////////
// QUEUE OPTIONAL DEFAULTS SCHEMA
/////////////////////////////////////////

export const QueueOptionalDefaultsSchema = QueueSchema.merge(z.object({
  id: z.string().optional(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
}))

export type QueueOptionalDefaults = z.infer<typeof QueueOptionalDefaultsSchema>

export default QueueSchema;
