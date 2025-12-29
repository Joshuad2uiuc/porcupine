import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { PasswordResetTokenUpdateManyMutationInputSchema } from '../inputTypeSchemas/PasswordResetTokenUpdateManyMutationInputSchema'
import { PasswordResetTokenUncheckedUpdateManyInputSchema } from '../inputTypeSchemas/PasswordResetTokenUncheckedUpdateManyInputSchema'
import { PasswordResetTokenWhereInputSchema } from '../inputTypeSchemas/PasswordResetTokenWhereInputSchema'

export const PasswordResetTokenUpdateManyAndReturnArgsSchema: z.ZodType<Prisma.PasswordResetTokenUpdateManyAndReturnArgs> = z.object({
  data: z.union([ PasswordResetTokenUpdateManyMutationInputSchema, PasswordResetTokenUncheckedUpdateManyInputSchema ]),
  where: PasswordResetTokenWhereInputSchema.optional(), 
  limit: z.number().optional(),
}).strict();

export default PasswordResetTokenUpdateManyAndReturnArgsSchema;
