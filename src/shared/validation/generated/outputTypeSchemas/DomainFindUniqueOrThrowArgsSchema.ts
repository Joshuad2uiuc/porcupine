import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { DomainWhereUniqueInputSchema } from '../inputTypeSchemas/DomainWhereUniqueInputSchema'

export const DomainFindUniqueOrThrowArgsSchema: z.ZodType<Omit<Prisma.DomainFindUniqueOrThrowArgs, "select" | "include">> = z.object({
  where: DomainWhereUniqueInputSchema, 
}).strict();

export default DomainFindUniqueOrThrowArgsSchema;
