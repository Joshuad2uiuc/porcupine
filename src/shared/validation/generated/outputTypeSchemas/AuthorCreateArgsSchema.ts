import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { AuthorCreateInputSchema } from '../inputTypeSchemas/AuthorCreateInputSchema'
import { AuthorUncheckedCreateInputSchema } from '../inputTypeSchemas/AuthorUncheckedCreateInputSchema'

export const AuthorCreateArgsSchema: z.ZodType<Omit<Prisma.AuthorCreateArgs, "select" | "include">> = z.object({
  data: z.union([ AuthorCreateInputSchema, AuthorUncheckedCreateInputSchema ]),
}).strict();

export default AuthorCreateArgsSchema;
