import { z } from 'zod';

/////////////////////////////////////////
// LIBRARY ITEM SCHEMA
/////////////////////////////////////////

export const LibraryItemSchema = z.object({
  id: z.number(),
  userId: z.string(),
  contentId: z.string(),
  addedAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
})

export type LibraryItem = z.infer<typeof LibraryItemSchema>

/////////////////////////////////////////
// LIBRARY ITEM PARTIAL SCHEMA
/////////////////////////////////////////

export const LibraryItemPartialSchema = LibraryItemSchema.partial()

export type LibraryItemPartial = z.infer<typeof LibraryItemPartialSchema>

/////////////////////////////////////////
// LIBRARY ITEM OPTIONAL DEFAULTS SCHEMA
/////////////////////////////////////////

export const LibraryItemOptionalDefaultsSchema = LibraryItemSchema.merge(z.object({
  id: z.number().optional(),
  addedAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
}))

export type LibraryItemOptionalDefaults = z.infer<typeof LibraryItemOptionalDefaultsSchema>

export default LibraryItemSchema;
