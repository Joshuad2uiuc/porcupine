import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { DomainAliasSelectSchema } from '../inputTypeSchemas/DomainAliasSelectSchema';
import { DomainAliasIncludeSchema } from '../inputTypeSchemas/DomainAliasIncludeSchema';

export const DomainAliasArgsSchema: z.ZodType<Prisma.DomainAliasDefaultArgs> = z.object({
  select: z.lazy(() => DomainAliasSelectSchema).optional(),
  include: z.lazy(() => DomainAliasIncludeSchema).optional(),
}).strict();

export default DomainAliasArgsSchema;
