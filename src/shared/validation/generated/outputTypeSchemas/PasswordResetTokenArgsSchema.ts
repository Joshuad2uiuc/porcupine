import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { PasswordResetTokenSelectSchema } from '../inputTypeSchemas/PasswordResetTokenSelectSchema';
import { PasswordResetTokenIncludeSchema } from '../inputTypeSchemas/PasswordResetTokenIncludeSchema';

export const PasswordResetTokenArgsSchema: z.ZodType<Prisma.PasswordResetTokenDefaultArgs> = z.object({
  select: z.lazy(() => PasswordResetTokenSelectSchema).optional(),
  include: z.lazy(() => PasswordResetTokenIncludeSchema).optional(),
}).strict();

export default PasswordResetTokenArgsSchema;
