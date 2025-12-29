import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { AuthorWhereUniqueInputSchema } from '../inputTypeSchemas/AuthorWhereUniqueInputSchema'
import { AuthorCreateInputSchema } from '../inputTypeSchemas/AuthorCreateInputSchema'
import { AuthorUncheckedCreateInputSchema } from '../inputTypeSchemas/AuthorUncheckedCreateInputSchema'
import { AuthorUpdateInputSchema } from '../inputTypeSchemas/AuthorUpdateInputSchema'
import { AuthorUncheckedUpdateInputSchema } from '../inputTypeSchemas/AuthorUncheckedUpdateInputSchema'

export const AuthorUpsertArgsSchema: z.ZodType<Omit<Prisma.AuthorUpsertArgs, "select" | "include">> = z.object({
  where: AuthorWhereUniqueInputSchema, 
  create: z.union([ AuthorCreateInputSchema, AuthorUncheckedCreateInputSchema ]),
  update: z.union([ AuthorUpdateInputSchema, AuthorUncheckedUpdateInputSchema ]),
}).strict();

export default AuthorUpsertArgsSchema;
