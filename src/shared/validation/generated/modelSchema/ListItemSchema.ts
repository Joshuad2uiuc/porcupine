import { z } from 'zod';

/////////////////////////////////////////
// LIST ITEM SCHEMA
/////////////////////////////////////////

export const ListItemSchema = z.object({
  id: z.number(),
  listId: z.string(),
  contentId: z.string(),
  position: z.string(),
  addedAt: z.coerce.date(),
})

export type ListItem = z.infer<typeof ListItemSchema>

/////////////////////////////////////////
// LIST ITEM PARTIAL SCHEMA
/////////////////////////////////////////

export const ListItemPartialSchema = ListItemSchema.partial()

export type ListItemPartial = z.infer<typeof ListItemPartialSchema>

/////////////////////////////////////////
// LIST ITEM OPTIONAL DEFAULTS SCHEMA
/////////////////////////////////////////

export const ListItemOptionalDefaultsSchema = ListItemSchema.merge(z.object({
  id: z.number().optional(),
  addedAt: z.coerce.date().optional(),
}))

export type ListItemOptionalDefaults = z.infer<typeof ListItemOptionalDefaultsSchema>

export default ListItemSchema;
