import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { PasswordResetTokenUpdateInputSchema } from '../inputTypeSchemas/PasswordResetTokenUpdateInputSchema'
import { PasswordResetTokenUncheckedUpdateInputSchema } from '../inputTypeSchemas/PasswordResetTokenUncheckedUpdateInputSchema'
import { PasswordResetTokenWhereUniqueInputSchema } from '../inputTypeSchemas/PasswordResetTokenWhereUniqueInputSchema'

export const PasswordResetTokenUpdateArgsSchema: z.ZodType<Omit<Prisma.PasswordResetTokenUpdateArgs, "select" | "include">> = z.object({
  data: z.union([ PasswordResetTokenUpdateInputSchema, PasswordResetTokenUncheckedUpdateInputSchema ]),
  where: PasswordResetTokenWhereUniqueInputSchema, 
}).strict();

export default PasswordResetTokenUpdateArgsSchema;
