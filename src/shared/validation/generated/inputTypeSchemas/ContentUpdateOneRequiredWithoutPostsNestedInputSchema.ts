import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentCreateWithoutPostsInputSchema } from './ContentCreateWithoutPostsInputSchema';
import { ContentUncheckedCreateWithoutPostsInputSchema } from './ContentUncheckedCreateWithoutPostsInputSchema';
import { ContentCreateOrConnectWithoutPostsInputSchema } from './ContentCreateOrConnectWithoutPostsInputSchema';
import { ContentUpsertWithoutPostsInputSchema } from './ContentUpsertWithoutPostsInputSchema';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';
import { ContentUpdateToOneWithWhereWithoutPostsInputSchema } from './ContentUpdateToOneWithWhereWithoutPostsInputSchema';
import { ContentUpdateWithoutPostsInputSchema } from './ContentUpdateWithoutPostsInputSchema';
import { ContentUncheckedUpdateWithoutPostsInputSchema } from './ContentUncheckedUpdateWithoutPostsInputSchema';

export const ContentUpdateOneRequiredWithoutPostsNestedInputSchema: z.ZodType<Prisma.ContentUpdateOneRequiredWithoutPostsNestedInput> = z.object({
  create: z.union([ z.lazy(() => ContentCreateWithoutPostsInputSchema), z.lazy(() => ContentUncheckedCreateWithoutPostsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => ContentCreateOrConnectWithoutPostsInputSchema).optional(),
  upsert: z.lazy(() => ContentUpsertWithoutPostsInputSchema).optional(),
  connect: z.lazy(() => ContentWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => ContentUpdateToOneWithWhereWithoutPostsInputSchema), z.lazy(() => ContentUpdateWithoutPostsInputSchema), z.lazy(() => ContentUncheckedUpdateWithoutPostsInputSchema) ]).optional(),
}).strict();

export default ContentUpdateOneRequiredWithoutPostsNestedInputSchema;
