import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { AuthorUpdateManyMutationInputSchema } from '../inputTypeSchemas/AuthorUpdateManyMutationInputSchema'
import { AuthorUncheckedUpdateManyInputSchema } from '../inputTypeSchemas/AuthorUncheckedUpdateManyInputSchema'
import { AuthorWhereInputSchema } from '../inputTypeSchemas/AuthorWhereInputSchema'

export const AuthorUpdateManyAndReturnArgsSchema: z.ZodType<Prisma.AuthorUpdateManyAndReturnArgs> = z.object({
  data: z.union([ AuthorUpdateManyMutationInputSchema, AuthorUncheckedUpdateManyInputSchema ]),
  where: AuthorWhereInputSchema.optional(), 
  limit: z.number().optional(),
}).strict();

export default AuthorUpdateManyAndReturnArgsSchema;
