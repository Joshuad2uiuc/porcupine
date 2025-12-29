import { z } from 'zod';

/////////////////////////////////////////
// LIST SCHEMA
/////////////////////////////////////////

export const ListSchema = z.object({
  id: z.string(),
  userId: z.string(),
  name: z.string(),
  isPublic: z.boolean(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  deletedAt: z.coerce.date().nullable(),
})

export type List = z.infer<typeof ListSchema>

/////////////////////////////////////////
// LIST PARTIAL SCHEMA
/////////////////////////////////////////

export const ListPartialSchema = ListSchema.partial()

export type ListPartial = z.infer<typeof ListPartialSchema>

/////////////////////////////////////////
// LIST OPTIONAL DEFAULTS SCHEMA
/////////////////////////////////////////

export const ListOptionalDefaultsSchema = ListSchema.merge(z.object({
  id: z.string().optional(),
  isPublic: z.boolean().optional(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
}))

export type ListOptionalDefaults = z.infer<typeof ListOptionalDefaultsSchema>

export default ListSchema;
