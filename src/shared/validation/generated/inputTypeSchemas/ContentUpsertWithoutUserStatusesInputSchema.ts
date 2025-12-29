import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentUpdateWithoutUserStatusesInputSchema } from './ContentUpdateWithoutUserStatusesInputSchema';
import { ContentUncheckedUpdateWithoutUserStatusesInputSchema } from './ContentUncheckedUpdateWithoutUserStatusesInputSchema';
import { ContentCreateWithoutUserStatusesInputSchema } from './ContentCreateWithoutUserStatusesInputSchema';
import { ContentUncheckedCreateWithoutUserStatusesInputSchema } from './ContentUncheckedCreateWithoutUserStatusesInputSchema';
import { ContentWhereInputSchema } from './ContentWhereInputSchema';

export const ContentUpsertWithoutUserStatusesInputSchema: z.ZodType<Prisma.ContentUpsertWithoutUserStatusesInput> = z.object({
  update: z.union([ z.lazy(() => ContentUpdateWithoutUserStatusesInputSchema), z.lazy(() => ContentUncheckedUpdateWithoutUserStatusesInputSchema) ]),
  create: z.union([ z.lazy(() => ContentCreateWithoutUserStatusesInputSchema), z.lazy(() => ContentUncheckedCreateWithoutUserStatusesInputSchema) ]),
  where: z.lazy(() => ContentWhereInputSchema).optional(),
}).strict();

export default ContentUpsertWithoutUserStatusesInputSchema;
