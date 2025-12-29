import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { DomainAliasWhereUniqueInputSchema } from '../inputTypeSchemas/DomainAliasWhereUniqueInputSchema'

export const DomainAliasFindUniqueOrThrowArgsSchema: z.ZodType<Omit<Prisma.DomainAliasFindUniqueOrThrowArgs, "select" | "include">> = z.object({
  where: DomainAliasWhereUniqueInputSchema, 
}).strict();

export default DomainAliasFindUniqueOrThrowArgsSchema;
