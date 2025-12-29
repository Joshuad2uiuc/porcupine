import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentWhereInputSchema } from './ContentWhereInputSchema';
import { ContentUpdateWithoutUserStatusesInputSchema } from './ContentUpdateWithoutUserStatusesInputSchema';
import { ContentUncheckedUpdateWithoutUserStatusesInputSchema } from './ContentUncheckedUpdateWithoutUserStatusesInputSchema';

export const ContentUpdateToOneWithWhereWithoutUserStatusesInputSchema: z.ZodType<Prisma.ContentUpdateToOneWithWhereWithoutUserStatusesInput> = z.object({
  where: z.lazy(() => ContentWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => ContentUpdateWithoutUserStatusesInputSchema), z.lazy(() => ContentUncheckedUpdateWithoutUserStatusesInputSchema) ]),
}).strict();

export default ContentUpdateToOneWithWhereWithoutUserStatusesInputSchema;
