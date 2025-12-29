import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { AuthorCreateWithoutContentsInputSchema } from './AuthorCreateWithoutContentsInputSchema';
import { AuthorUncheckedCreateWithoutContentsInputSchema } from './AuthorUncheckedCreateWithoutContentsInputSchema';
import { AuthorCreateOrConnectWithoutContentsInputSchema } from './AuthorCreateOrConnectWithoutContentsInputSchema';
import { AuthorWhereUniqueInputSchema } from './AuthorWhereUniqueInputSchema';

export const AuthorCreateNestedOneWithoutContentsInputSchema: z.ZodType<Prisma.AuthorCreateNestedOneWithoutContentsInput> = z.object({
  create: z.union([ z.lazy(() => AuthorCreateWithoutContentsInputSchema), z.lazy(() => AuthorUncheckedCreateWithoutContentsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => AuthorCreateOrConnectWithoutContentsInputSchema).optional(),
  connect: z.lazy(() => AuthorWhereUniqueInputSchema).optional(),
}).strict();

export default AuthorCreateNestedOneWithoutContentsInputSchema;
