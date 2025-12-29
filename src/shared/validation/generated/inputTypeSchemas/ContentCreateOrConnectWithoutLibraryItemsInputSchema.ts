import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';
import { ContentCreateWithoutLibraryItemsInputSchema } from './ContentCreateWithoutLibraryItemsInputSchema';
import { ContentUncheckedCreateWithoutLibraryItemsInputSchema } from './ContentUncheckedCreateWithoutLibraryItemsInputSchema';

export const ContentCreateOrConnectWithoutLibraryItemsInputSchema: z.ZodType<Prisma.ContentCreateOrConnectWithoutLibraryItemsInput> = z.object({
  where: z.lazy(() => ContentWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => ContentCreateWithoutLibraryItemsInputSchema), z.lazy(() => ContentUncheckedCreateWithoutLibraryItemsInputSchema) ]),
}).strict();

export default ContentCreateOrConnectWithoutLibraryItemsInputSchema;
