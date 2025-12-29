import { z } from 'zod';
import { ReadingStatusSchema } from '../inputTypeSchemas/ReadingStatusSchema'

/////////////////////////////////////////
// USER CONTENT STATUS SCHEMA
/////////////////////////////////////////

export const UserContentStatusSchema = z.object({
  status: ReadingStatusSchema,
  id: z.number(),
  userId: z.string(),
  contentId: z.string(),
  progress: z.number().nullable(),
  startedAt: z.coerce.date().nullable(),
  completedAt: z.coerce.date().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
})

export type UserContentStatus = z.infer<typeof UserContentStatusSchema>

/////////////////////////////////////////
// USER CONTENT STATUS PARTIAL SCHEMA
/////////////////////////////////////////

export const UserContentStatusPartialSchema = UserContentStatusSchema.partial()

export type UserContentStatusPartial = z.infer<typeof UserContentStatusPartialSchema>

/////////////////////////////////////////
// USER CONTENT STATUS OPTIONAL DEFAULTS SCHEMA
/////////////////////////////////////////

export const UserContentStatusOptionalDefaultsSchema = UserContentStatusSchema.merge(z.object({
  id: z.number().optional(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
}))

export type UserContentStatusOptionalDefaults = z.infer<typeof UserContentStatusOptionalDefaultsSchema>

export default UserContentStatusSchema;
