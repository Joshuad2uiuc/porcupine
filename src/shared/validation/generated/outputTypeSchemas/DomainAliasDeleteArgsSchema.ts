import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { DomainAliasWhereUniqueInputSchema } from '../inputTypeSchemas/DomainAliasWhereUniqueInputSchema'

export const DomainAliasDeleteArgsSchema: z.ZodType<Omit<Prisma.DomainAliasDeleteArgs, "select" | "include">> = z.object({
  where: DomainAliasWhereUniqueInputSchema, 
}).strict();

export default DomainAliasDeleteArgsSchema;
