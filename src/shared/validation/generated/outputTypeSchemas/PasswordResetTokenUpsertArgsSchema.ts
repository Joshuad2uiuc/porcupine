import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { PasswordResetTokenWhereUniqueInputSchema } from '../inputTypeSchemas/PasswordResetTokenWhereUniqueInputSchema'
import { PasswordResetTokenCreateInputSchema } from '../inputTypeSchemas/PasswordResetTokenCreateInputSchema'
import { PasswordResetTokenUncheckedCreateInputSchema } from '../inputTypeSchemas/PasswordResetTokenUncheckedCreateInputSchema'
import { PasswordResetTokenUpdateInputSchema } from '../inputTypeSchemas/PasswordResetTokenUpdateInputSchema'
import { PasswordResetTokenUncheckedUpdateInputSchema } from '../inputTypeSchemas/PasswordResetTokenUncheckedUpdateInputSchema'

export const PasswordResetTokenUpsertArgsSchema: z.ZodType<Omit<Prisma.PasswordResetTokenUpsertArgs, "select" | "include">> = z.object({
  where: PasswordResetTokenWhereUniqueInputSchema, 
  create: z.union([ PasswordResetTokenCreateInputSchema, PasswordResetTokenUncheckedCreateInputSchema ]),
  update: z.union([ PasswordResetTokenUpdateInputSchema, PasswordResetTokenUncheckedUpdateInputSchema ]),
}).strict();

export default PasswordResetTokenUpsertArgsSchema;
