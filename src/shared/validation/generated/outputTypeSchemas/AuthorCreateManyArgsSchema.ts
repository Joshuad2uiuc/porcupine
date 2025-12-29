import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { AuthorCreateManyInputSchema } from '../inputTypeSchemas/AuthorCreateManyInputSchema'

export const AuthorCreateManyArgsSchema: z.ZodType<Prisma.AuthorCreateManyArgs> = z.object({
  data: z.union([ AuthorCreateManyInputSchema, AuthorCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict();

export default AuthorCreateManyArgsSchema;
