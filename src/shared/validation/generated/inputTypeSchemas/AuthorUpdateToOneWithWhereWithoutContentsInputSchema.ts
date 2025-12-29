import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { AuthorWhereInputSchema } from './AuthorWhereInputSchema';
import { AuthorUpdateWithoutContentsInputSchema } from './AuthorUpdateWithoutContentsInputSchema';
import { AuthorUncheckedUpdateWithoutContentsInputSchema } from './AuthorUncheckedUpdateWithoutContentsInputSchema';

export const AuthorUpdateToOneWithWhereWithoutContentsInputSchema: z.ZodType<Prisma.AuthorUpdateToOneWithWhereWithoutContentsInput> = z.object({
  where: z.lazy(() => AuthorWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => AuthorUpdateWithoutContentsInputSchema), z.lazy(() => AuthorUncheckedUpdateWithoutContentsInputSchema) ]),
}).strict();

export default AuthorUpdateToOneWithWhereWithoutContentsInputSchema;
