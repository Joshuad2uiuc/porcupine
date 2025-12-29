import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { PasswordResetTokenWhereInputSchema } from './PasswordResetTokenWhereInputSchema';

export const PasswordResetTokenListRelationFilterSchema: z.ZodType<Prisma.PasswordResetTokenListRelationFilter> = z.object({
  every: z.lazy(() => PasswordResetTokenWhereInputSchema).optional(),
  some: z.lazy(() => PasswordResetTokenWhereInputSchema).optional(),
  none: z.lazy(() => PasswordResetTokenWhereInputSchema).optional(),
}).strict();

export default PasswordResetTokenListRelationFilterSchema;
