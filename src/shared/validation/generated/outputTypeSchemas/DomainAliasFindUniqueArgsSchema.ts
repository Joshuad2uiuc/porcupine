import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { DomainAliasWhereUniqueInputSchema } from '../inputTypeSchemas/DomainAliasWhereUniqueInputSchema'

export const DomainAliasFindUniqueArgsSchema: z.ZodType<Omit<Prisma.DomainAliasFindUniqueArgs, "select" | "include">> = z.object({
  where: DomainAliasWhereUniqueInputSchema, 
}).strict();

export default DomainAliasFindUniqueArgsSchema;
