import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentCreateWithoutLibraryItemsInputSchema } from './ContentCreateWithoutLibraryItemsInputSchema';
import { ContentUncheckedCreateWithoutLibraryItemsInputSchema } from './ContentUncheckedCreateWithoutLibraryItemsInputSchema';
import { ContentCreateOrConnectWithoutLibraryItemsInputSchema } from './ContentCreateOrConnectWithoutLibraryItemsInputSchema';
import { ContentUpsertWithoutLibraryItemsInputSchema } from './ContentUpsertWithoutLibraryItemsInputSchema';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';
import { ContentUpdateToOneWithWhereWithoutLibraryItemsInputSchema } from './ContentUpdateToOneWithWhereWithoutLibraryItemsInputSchema';
import { ContentUpdateWithoutLibraryItemsInputSchema } from './ContentUpdateWithoutLibraryItemsInputSchema';
import { ContentUncheckedUpdateWithoutLibraryItemsInputSchema } from './ContentUncheckedUpdateWithoutLibraryItemsInputSchema';

export const ContentUpdateOneRequiredWithoutLibraryItemsNestedInputSchema: z.ZodType<Prisma.ContentUpdateOneRequiredWithoutLibraryItemsNestedInput> = z.object({
  create: z.union([ z.lazy(() => ContentCreateWithoutLibraryItemsInputSchema), z.lazy(() => ContentUncheckedCreateWithoutLibraryItemsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => ContentCreateOrConnectWithoutLibraryItemsInputSchema).optional(),
  upsert: z.lazy(() => ContentUpsertWithoutLibraryItemsInputSchema).optional(),
  connect: z.lazy(() => ContentWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => ContentUpdateToOneWithWhereWithoutLibraryItemsInputSchema), z.lazy(() => ContentUpdateWithoutLibraryItemsInputSchema), z.lazy(() => ContentUncheckedUpdateWithoutLibraryItemsInputSchema) ]).optional(),
}).strict();

export default ContentUpdateOneRequiredWithoutLibraryItemsNestedInputSchema;
