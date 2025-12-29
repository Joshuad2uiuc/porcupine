import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { AuthorWhereInputSchema } from '../inputTypeSchemas/AuthorWhereInputSchema'

export const AuthorDeleteManyArgsSchema: z.ZodType<Prisma.AuthorDeleteManyArgs> = z.object({
  where: AuthorWhereInputSchema.optional(), 
  limit: z.number().optional(),
}).strict();

export default AuthorDeleteManyArgsSchema;
