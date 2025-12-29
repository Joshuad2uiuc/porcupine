import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { AuthorSelectSchema } from '../inputTypeSchemas/AuthorSelectSchema';
import { AuthorIncludeSchema } from '../inputTypeSchemas/AuthorIncludeSchema';

export const AuthorArgsSchema: z.ZodType<Prisma.AuthorDefaultArgs> = z.object({
  select: z.lazy(() => AuthorSelectSchema).optional(),
  include: z.lazy(() => AuthorIncludeSchema).optional(),
}).strict();

export default AuthorArgsSchema;
