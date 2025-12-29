import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { PasswordResetTokenWhereInputSchema } from '../inputTypeSchemas/PasswordResetTokenWhereInputSchema'
import { PasswordResetTokenOrderByWithRelationInputSchema } from '../inputTypeSchemas/PasswordResetTokenOrderByWithRelationInputSchema'
import { PasswordResetTokenWhereUniqueInputSchema } from '../inputTypeSchemas/PasswordResetTokenWhereUniqueInputSchema'
import { PasswordResetTokenScalarFieldEnumSchema } from '../inputTypeSchemas/PasswordResetTokenScalarFieldEnumSchema'

export const PasswordResetTokenFindFirstOrThrowArgsSchema: z.ZodType<Omit<Prisma.PasswordResetTokenFindFirstOrThrowArgs, "select" | "include">> = z.object({
  where: PasswordResetTokenWhereInputSchema.optional(), 
  orderBy: z.union([ PasswordResetTokenOrderByWithRelationInputSchema.array(), PasswordResetTokenOrderByWithRelationInputSchema ]).optional(),
  cursor: PasswordResetTokenWhereUniqueInputSchema.optional(), 
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ PasswordResetTokenScalarFieldEnumSchema, PasswordResetTokenScalarFieldEnumSchema.array() ]).optional(),
}).strict();

export default PasswordResetTokenFindFirstOrThrowArgsSchema;
