import { z } from 'zod';

export const DomainAliasScalarFieldEnumSchema = z.enum(['id','domainId','alias','createdAt']);

export default DomainAliasScalarFieldEnumSchema;
