import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { AuthorWhereUniqueInputSchema } from './AuthorWhereUniqueInputSchema';
import { AuthorCreateWithoutContentsInputSchema } from './AuthorCreateWithoutContentsInputSchema';
import { AuthorUncheckedCreateWithoutContentsInputSchema } from './AuthorUncheckedCreateWithoutContentsInputSchema';

export const AuthorCreateOrConnectWithoutContentsInputSchema: z.ZodType<Prisma.AuthorCreateOrConnectWithoutContentsInput> = z.object({
  where: z.lazy(() => AuthorWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => AuthorCreateWithoutContentsInputSchema), z.lazy(() => AuthorUncheckedCreateWithoutContentsInputSchema) ]),
}).strict();

export default AuthorCreateOrConnectWithoutContentsInputSchema;
