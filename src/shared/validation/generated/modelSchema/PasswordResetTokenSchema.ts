import { z } from 'zod';

/////////////////////////////////////////
// PASSWORD RESET TOKEN SCHEMA
/////////////////////////////////////////

export const PasswordResetTokenSchema = z.object({
  id: z.string(),
  email: z.string(),
  userId: z.string(),
  tokenHash: z.string(),
  createdAt: z.coerce.date(),
  expiresAt: z.coerce.date(),
  usedAt: z.coerce.date().nullable(),
})

export type PasswordResetToken = z.infer<typeof PasswordResetTokenSchema>

/////////////////////////////////////////
// PASSWORD RESET TOKEN PARTIAL SCHEMA
/////////////////////////////////////////

export const PasswordResetTokenPartialSchema = PasswordResetTokenSchema.partial()

export type PasswordResetTokenPartial = z.infer<typeof PasswordResetTokenPartialSchema>

/////////////////////////////////////////
// PASSWORD RESET TOKEN OPTIONAL DEFAULTS SCHEMA
/////////////////////////////////////////

export const PasswordResetTokenOptionalDefaultsSchema = PasswordResetTokenSchema.merge(z.object({
  id: z.string().optional(),
  createdAt: z.coerce.date().optional(),
}))

export type PasswordResetTokenOptionalDefaults = z.infer<typeof PasswordResetTokenOptionalDefaultsSchema>

export default PasswordResetTokenSchema;
