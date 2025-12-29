import { z } from 'zod';

/////////////////////////////////////////
// AUTHOR SCHEMA
/////////////////////////////////////////

export const AuthorSchema = z.object({
  id: z.string(),
  name: z.string(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
})

export type Author = z.infer<typeof AuthorSchema>

/////////////////////////////////////////
// AUTHOR PARTIAL SCHEMA
/////////////////////////////////////////

export const AuthorPartialSchema = AuthorSchema.partial()

export type AuthorPartial = z.infer<typeof AuthorPartialSchema>

/////////////////////////////////////////
// AUTHOR OPTIONAL DEFAULTS SCHEMA
/////////////////////////////////////////

export const AuthorOptionalDefaultsSchema = AuthorSchema.merge(z.object({
  id: z.string().optional(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
}))

export type AuthorOptionalDefaults = z.infer<typeof AuthorOptionalDefaultsSchema>

export default AuthorSchema;
