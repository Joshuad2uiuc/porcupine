import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { AuthorCreateManyInputSchema } from '../inputTypeSchemas/AuthorCreateManyInputSchema'

export const AuthorCreateManyAndReturnArgsSchema: z.ZodType<Prisma.AuthorCreateManyAndReturnArgs> = z.object({
  data: z.union([ AuthorCreateManyInputSchema, AuthorCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict();

export default AuthorCreateManyAndReturnArgsSchema;
