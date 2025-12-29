import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentCreateWithoutPostsInputSchema } from './ContentCreateWithoutPostsInputSchema';
import { ContentUncheckedCreateWithoutPostsInputSchema } from './ContentUncheckedCreateWithoutPostsInputSchema';
import { ContentCreateOrConnectWithoutPostsInputSchema } from './ContentCreateOrConnectWithoutPostsInputSchema';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';

export const ContentCreateNestedOneWithoutPostsInputSchema: z.ZodType<Prisma.ContentCreateNestedOneWithoutPostsInput> = z.object({
  create: z.union([ z.lazy(() => ContentCreateWithoutPostsInputSchema), z.lazy(() => ContentUncheckedCreateWithoutPostsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => ContentCreateOrConnectWithoutPostsInputSchema).optional(),
  connect: z.lazy(() => ContentWhereUniqueInputSchema).optional(),
}).strict();

export default ContentCreateNestedOneWithoutPostsInputSchema;
