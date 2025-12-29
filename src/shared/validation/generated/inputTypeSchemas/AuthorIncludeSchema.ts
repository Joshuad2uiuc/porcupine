import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ContentFindManyArgsSchema } from "../outputTypeSchemas/ContentFindManyArgsSchema"
import { AuthorCountOutputTypeArgsSchema } from "../outputTypeSchemas/AuthorCountOutputTypeArgsSchema"

export const AuthorIncludeSchema: z.ZodType<Prisma.AuthorInclude> = z.object({
  contents: z.union([z.boolean(),z.lazy(() => ContentFindManyArgsSchema)]).optional(),
  _count: z.union([z.boolean(),z.lazy(() => AuthorCountOutputTypeArgsSchema)]).optional(),
}).strict();

export default AuthorIncludeSchema;
