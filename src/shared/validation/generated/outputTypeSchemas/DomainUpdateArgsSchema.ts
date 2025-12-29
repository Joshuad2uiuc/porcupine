import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { DomainUpdateInputSchema } from '../inputTypeSchemas/DomainUpdateInputSchema'
import { DomainUncheckedUpdateInputSchema } from '../inputTypeSchemas/DomainUncheckedUpdateInputSchema'
import { DomainWhereUniqueInputSchema } from '../inputTypeSchemas/DomainWhereUniqueInputSchema'

export const DomainUpdateArgsSchema: z.ZodType<Omit<Prisma.DomainUpdateArgs, "select" | "include">> = z.object({
  data: z.union([ DomainUpdateInputSchema, DomainUncheckedUpdateInputSchema ]),
  where: DomainWhereUniqueInputSchema, 
}).strict();

export default DomainUpdateArgsSchema;
