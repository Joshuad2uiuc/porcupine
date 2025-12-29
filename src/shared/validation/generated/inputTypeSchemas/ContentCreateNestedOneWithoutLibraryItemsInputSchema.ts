import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentCreateWithoutLibraryItemsInputSchema } from './ContentCreateWithoutLibraryItemsInputSchema';
import { ContentUncheckedCreateWithoutLibraryItemsInputSchema } from './ContentUncheckedCreateWithoutLibraryItemsInputSchema';
import { ContentCreateOrConnectWithoutLibraryItemsInputSchema } from './ContentCreateOrConnectWithoutLibraryItemsInputSchema';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';

export const ContentCreateNestedOneWithoutLibraryItemsInputSchema: z.ZodType<Prisma.ContentCreateNestedOneWithoutLibraryItemsInput> = z.object({
  create: z.union([ z.lazy(() => ContentCreateWithoutLibraryItemsInputSchema), z.lazy(() => ContentUncheckedCreateWithoutLibraryItemsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => ContentCreateOrConnectWithoutLibraryItemsInputSchema).optional(),
  connect: z.lazy(() => ContentWhereUniqueInputSchema).optional(),
}).strict();

export default ContentCreateNestedOneWithoutLibraryItemsInputSchema;
