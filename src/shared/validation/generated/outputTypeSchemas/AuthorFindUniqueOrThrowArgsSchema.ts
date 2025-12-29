import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { AuthorWhereUniqueInputSchema } from '../inputTypeSchemas/AuthorWhereUniqueInputSchema'

export const AuthorFindUniqueOrThrowArgsSchema: z.ZodType<Omit<Prisma.AuthorFindUniqueOrThrowArgs, "select" | "include">> = z.object({
  where: AuthorWhereUniqueInputSchema, 
}).strict();

export default AuthorFindUniqueOrThrowArgsSchema;
