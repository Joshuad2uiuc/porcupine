import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { DomainArgsSchema } from "../outputTypeSchemas/DomainArgsSchema"

export const DomainAliasSelectSchema: z.ZodType<Prisma.DomainAliasSelect> = z.object({
  id: z.boolean().optional(),
  domainId: z.boolean().optional(),
  alias: z.boolean().optional(),
  createdAt: z.boolean().optional(),
  domain: z.union([z.boolean(),z.lazy(() => DomainArgsSchema)]).optional(),
}).strict()

export default DomainAliasSelectSchema;
