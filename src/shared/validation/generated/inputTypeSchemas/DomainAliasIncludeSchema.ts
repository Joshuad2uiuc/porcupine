import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { DomainArgsSchema } from "../outputTypeSchemas/DomainArgsSchema"

export const DomainAliasIncludeSchema: z.ZodType<Prisma.DomainAliasInclude> = z.object({
  domain: z.union([z.boolean(),z.lazy(() => DomainArgsSchema)]).optional(),
}).strict();

export default DomainAliasIncludeSchema;
