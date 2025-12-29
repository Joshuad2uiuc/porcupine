import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { AuthorWhereUniqueInputSchema } from '../inputTypeSchemas/AuthorWhereUniqueInputSchema'

export const AuthorFindUniqueArgsSchema: z.ZodType<Omit<Prisma.AuthorFindUniqueArgs, "select" | "include">> = z.object({
  where: AuthorWhereUniqueInputSchema, 
}).strict();

export default AuthorFindUniqueArgsSchema;
