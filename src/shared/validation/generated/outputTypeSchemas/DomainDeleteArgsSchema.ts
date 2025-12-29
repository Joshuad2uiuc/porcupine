import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { DomainWhereUniqueInputSchema } from '../inputTypeSchemas/DomainWhereUniqueInputSchema'

export const DomainDeleteArgsSchema: z.ZodType<Omit<Prisma.DomainDeleteArgs, "select" | "include">> = z.object({
  where: DomainWhereUniqueInputSchema, 
}).strict();

export default DomainDeleteArgsSchema;
