import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { DomainWhereUniqueInputSchema } from '../inputTypeSchemas/DomainWhereUniqueInputSchema'

export const DomainFindUniqueArgsSchema: z.ZodType<Omit<Prisma.DomainFindUniqueArgs, "select" | "include">> = z.object({
  where: DomainWhereUniqueInputSchema, 
}).strict();

export default DomainFindUniqueArgsSchema;
