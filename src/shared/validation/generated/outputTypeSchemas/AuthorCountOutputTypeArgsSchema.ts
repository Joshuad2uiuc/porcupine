import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { AuthorCountOutputTypeSelectSchema } from './AuthorCountOutputTypeSelectSchema';

export const AuthorCountOutputTypeArgsSchema: z.ZodType<Prisma.AuthorCountOutputTypeDefaultArgs> = z.object({
  select: z.lazy(() => AuthorCountOutputTypeSelectSchema).nullish(),
}).strict();

export default AuthorCountOutputTypeSelectSchema;
