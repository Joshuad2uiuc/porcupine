import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { AuthorUpdateInputSchema } from '../inputTypeSchemas/AuthorUpdateInputSchema'
import { AuthorUncheckedUpdateInputSchema } from '../inputTypeSchemas/AuthorUncheckedUpdateInputSchema'
import { AuthorWhereUniqueInputSchema } from '../inputTypeSchemas/AuthorWhereUniqueInputSchema'

export const AuthorUpdateArgsSchema: z.ZodType<Omit<Prisma.AuthorUpdateArgs, "select" | "include">> = z.object({
  data: z.union([ AuthorUpdateInputSchema, AuthorUncheckedUpdateInputSchema ]),
  where: AuthorWhereUniqueInputSchema, 
}).strict();

export default AuthorUpdateArgsSchema;
