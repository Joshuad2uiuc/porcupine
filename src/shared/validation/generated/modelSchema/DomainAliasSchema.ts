import { z } from 'zod';

/////////////////////////////////////////
// DOMAIN ALIAS SCHEMA
/////////////////////////////////////////

export const DomainAliasSchema = z.object({
  id: z.string(),
  domainId: z.string(),
  alias: z.string(),
  createdAt: z.coerce.date(),
})

export type DomainAlias = z.infer<typeof DomainAliasSchema>

/////////////////////////////////////////
// DOMAIN ALIAS PARTIAL SCHEMA
/////////////////////////////////////////

export const DomainAliasPartialSchema = DomainAliasSchema.partial()

export type DomainAliasPartial = z.infer<typeof DomainAliasPartialSchema>

/////////////////////////////////////////
// DOMAIN ALIAS OPTIONAL DEFAULTS SCHEMA
/////////////////////////////////////////

export const DomainAliasOptionalDefaultsSchema = DomainAliasSchema.merge(z.object({
  id: z.string().optional(),
  createdAt: z.coerce.date().optional(),
}))

export type DomainAliasOptionalDefaults = z.infer<typeof DomainAliasOptionalDefaultsSchema>

export default DomainAliasSchema;
