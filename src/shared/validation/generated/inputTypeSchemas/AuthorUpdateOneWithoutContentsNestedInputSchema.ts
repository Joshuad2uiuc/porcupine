import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { AuthorCreateWithoutContentsInputSchema } from './AuthorCreateWithoutContentsInputSchema';
import { AuthorUncheckedCreateWithoutContentsInputSchema } from './AuthorUncheckedCreateWithoutContentsInputSchema';
import { AuthorCreateOrConnectWithoutContentsInputSchema } from './AuthorCreateOrConnectWithoutContentsInputSchema';
import { AuthorUpsertWithoutContentsInputSchema } from './AuthorUpsertWithoutContentsInputSchema';
import { AuthorWhereInputSchema } from './AuthorWhereInputSchema';
import { AuthorWhereUniqueInputSchema } from './AuthorWhereUniqueInputSchema';
import { AuthorUpdateToOneWithWhereWithoutContentsInputSchema } from './AuthorUpdateToOneWithWhereWithoutContentsInputSchema';
import { AuthorUpdateWithoutContentsInputSchema } from './AuthorUpdateWithoutContentsInputSchema';
import { AuthorUncheckedUpdateWithoutContentsInputSchema } from './AuthorUncheckedUpdateWithoutContentsInputSchema';

export const AuthorUpdateOneWithoutContentsNestedInputSchema: z.ZodType<Prisma.AuthorUpdateOneWithoutContentsNestedInput> = z.object({
  create: z.union([ z.lazy(() => AuthorCreateWithoutContentsInputSchema), z.lazy(() => AuthorUncheckedCreateWithoutContentsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => AuthorCreateOrConnectWithoutContentsInputSchema).optional(),
  upsert: z.lazy(() => AuthorUpsertWithoutContentsInputSchema).optional(),
  disconnect: z.union([ z.boolean(),z.lazy(() => AuthorWhereInputSchema) ]).optional(),
  delete: z.union([ z.boolean(),z.lazy(() => AuthorWhereInputSchema) ]).optional(),
  connect: z.lazy(() => AuthorWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => AuthorUpdateToOneWithWhereWithoutContentsInputSchema), z.lazy(() => AuthorUpdateWithoutContentsInputSchema), z.lazy(() => AuthorUncheckedUpdateWithoutContentsInputSchema) ]).optional(),
}).strict();

export default AuthorUpdateOneWithoutContentsNestedInputSchema;
