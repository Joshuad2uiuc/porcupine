import { z } from 'zod';
import { DomainTypeSchema } from '../inputTypeSchemas/DomainTypeSchema'
import { DomainStatusSchema } from '../inputTypeSchemas/DomainStatusSchema'

/////////////////////////////////////////
// DOMAIN SCHEMA
/////////////////////////////////////////

export const DomainSchema = z.object({
  type: DomainTypeSchema,
  status: DomainStatusSchema,
  id: z.string(),
  name: z.string(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  isBlocked: z.boolean(),
  blockedAt: z.coerce.date().nullable(),
  blockedBy: z.string().nullable(),
  blockReason: z.string().nullable(),
})

export type Domain = z.infer<typeof DomainSchema>

/////////////////////////////////////////
// DOMAIN PARTIAL SCHEMA
/////////////////////////////////////////

export const DomainPartialSchema = DomainSchema.partial()

export type DomainPartial = z.infer<typeof DomainPartialSchema>

/////////////////////////////////////////
// DOMAIN OPTIONAL DEFAULTS SCHEMA
/////////////////////////////////////////

export const DomainOptionalDefaultsSchema = DomainSchema.merge(z.object({
  type: DomainTypeSchema.optional(),
  status: DomainStatusSchema.optional(),
  id: z.string().optional(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  isBlocked: z.boolean().optional(),
}))

export type DomainOptionalDefaults = z.infer<typeof DomainOptionalDefaultsSchema>

export default DomainSchema;
