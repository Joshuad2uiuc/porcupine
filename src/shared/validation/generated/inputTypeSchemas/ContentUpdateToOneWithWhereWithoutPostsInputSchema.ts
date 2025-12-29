import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentWhereInputSchema } from './ContentWhereInputSchema';
import { ContentUpdateWithoutPostsInputSchema } from './ContentUpdateWithoutPostsInputSchema';
import { ContentUncheckedUpdateWithoutPostsInputSchema } from './ContentUncheckedUpdateWithoutPostsInputSchema';

export const ContentUpdateToOneWithWhereWithoutPostsInputSchema: z.ZodType<Prisma.ContentUpdateToOneWithWhereWithoutPostsInput> = z.object({
  where: z.lazy(() => ContentWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => ContentUpdateWithoutPostsInputSchema), z.lazy(() => ContentUncheckedUpdateWithoutPostsInputSchema) ]),
}).strict();

export default ContentUpdateToOneWithWhereWithoutPostsInputSchema;
