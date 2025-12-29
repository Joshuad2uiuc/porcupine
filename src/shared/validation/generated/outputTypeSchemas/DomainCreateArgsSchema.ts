import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { DomainCreateInputSchema } from '../inputTypeSchemas/DomainCreateInputSchema'
import { DomainUncheckedCreateInputSchema } from '../inputTypeSchemas/DomainUncheckedCreateInputSchema'

export const DomainCreateArgsSchema: z.ZodType<Omit<Prisma.DomainCreateArgs, "select" | "include">> = z.object({
  data: z.union([ DomainCreateInputSchema, DomainUncheckedCreateInputSchema ]),
}).strict();

export default DomainCreateArgsSchema;
