import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { AuthorUpdateWithoutContentsInputSchema } from './AuthorUpdateWithoutContentsInputSchema';
import { AuthorUncheckedUpdateWithoutContentsInputSchema } from './AuthorUncheckedUpdateWithoutContentsInputSchema';
import { AuthorCreateWithoutContentsInputSchema } from './AuthorCreateWithoutContentsInputSchema';
import { AuthorUncheckedCreateWithoutContentsInputSchema } from './AuthorUncheckedCreateWithoutContentsInputSchema';
import { AuthorWhereInputSchema } from './AuthorWhereInputSchema';

export const AuthorUpsertWithoutContentsInputSchema: z.ZodType<Prisma.AuthorUpsertWithoutContentsInput> = z.object({
  update: z.union([ z.lazy(() => AuthorUpdateWithoutContentsInputSchema), z.lazy(() => AuthorUncheckedUpdateWithoutContentsInputSchema) ]),
  create: z.union([ z.lazy(() => AuthorCreateWithoutContentsInputSchema), z.lazy(() => AuthorUncheckedCreateWithoutContentsInputSchema) ]),
  where: z.lazy(() => AuthorWhereInputSchema).optional(),
}).strict();

export default AuthorUpsertWithoutContentsInputSchema;
