import { z } from 'zod';
import type { Prisma } from '@prisma/client';

export const AuthorCountOutputTypeSelectSchema: z.ZodType<Prisma.AuthorCountOutputTypeSelect> = z.object({
  contents: z.boolean().optional(),
}).strict();

export default AuthorCountOutputTypeSelectSchema;
