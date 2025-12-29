import { z } from 'zod';

/////////////////////////////////////////
// MAGIC LINK TOKEN SCHEMA
/////////////////////////////////////////

export const MagicLinkTokenSchema = z.object({
  id: z.string(),
  email: z.string(),
  tokenHash: z.string(),
  createdAt: z.coerce.date(),
  expiresAt: z.coerce.date(),
  usedAt: z.coerce.date().nullable(),
})

export type MagicLinkToken = z.infer<typeof MagicLinkTokenSchema>

/////////////////////////////////////////
// MAGIC LINK TOKEN PARTIAL SCHEMA
/////////////////////////////////////////

export const MagicLinkTokenPartialSchema = MagicLinkTokenSchema.partial()

export type MagicLinkTokenPartial = z.infer<typeof MagicLinkTokenPartialSchema>

/////////////////////////////////////////
// MAGIC LINK TOKEN OPTIONAL DEFAULTS SCHEMA
/////////////////////////////////////////

export const MagicLinkTokenOptionalDefaultsSchema = MagicLinkTokenSchema.merge(z.object({
  id: z.string().optional(),
  createdAt: z.coerce.date().optional(),
}))

export type MagicLinkTokenOptionalDefaults = z.infer<typeof MagicLinkTokenOptionalDefaultsSchema>

export default MagicLinkTokenSchema;
