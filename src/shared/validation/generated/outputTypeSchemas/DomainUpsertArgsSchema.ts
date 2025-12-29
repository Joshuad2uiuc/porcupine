import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { DomainWhereUniqueInputSchema } from '../inputTypeSchemas/DomainWhereUniqueInputSchema'
import { DomainCreateInputSchema } from '../inputTypeSchemas/DomainCreateInputSchema'
import { DomainUncheckedCreateInputSchema } from '../inputTypeSchemas/DomainUncheckedCreateInputSchema'
import { DomainUpdateInputSchema } from '../inputTypeSchemas/DomainUpdateInputSchema'
import { DomainUncheckedUpdateInputSchema } from '../inputTypeSchemas/DomainUncheckedUpdateInputSchema'

export const DomainUpsertArgsSchema: z.ZodType<Omit<Prisma.DomainUpsertArgs, "select" | "include">> = z.object({
  where: DomainWhereUniqueInputSchema, 
  create: z.union([ DomainCreateInputSchema, DomainUncheckedCreateInputSchema ]),
  update: z.union([ DomainUpdateInputSchema, DomainUncheckedUpdateInputSchema ]),
}).strict();

export default DomainUpsertArgsSchema;
