import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentCreateWithoutListItemsInputSchema } from './ContentCreateWithoutListItemsInputSchema';
import { ContentUncheckedCreateWithoutListItemsInputSchema } from './ContentUncheckedCreateWithoutListItemsInputSchema';
import { ContentCreateOrConnectWithoutListItemsInputSchema } from './ContentCreateOrConnectWithoutListItemsInputSchema';
import { ContentUpsertWithoutListItemsInputSchema } from './ContentUpsertWithoutListItemsInputSchema';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';
import { ContentUpdateToOneWithWhereWithoutListItemsInputSchema } from './ContentUpdateToOneWithWhereWithoutListItemsInputSchema';
import { ContentUpdateWithoutListItemsInputSchema } from './ContentUpdateWithoutListItemsInputSchema';
import { ContentUncheckedUpdateWithoutListItemsInputSchema } from './ContentUncheckedUpdateWithoutListItemsInputSchema';

export const ContentUpdateOneRequiredWithoutListItemsNestedInputSchema: z.ZodType<Prisma.ContentUpdateOneRequiredWithoutListItemsNestedInput> = z.object({
  create: z.union([ z.lazy(() => ContentCreateWithoutListItemsInputSchema), z.lazy(() => ContentUncheckedCreateWithoutListItemsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => ContentCreateOrConnectWithoutListItemsInputSchema).optional(),
  upsert: z.lazy(() => ContentUpsertWithoutListItemsInputSchema).optional(),
  connect: z.lazy(() => ContentWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => ContentUpdateToOneWithWhereWithoutListItemsInputSchema), z.lazy(() => ContentUpdateWithoutListItemsInputSchema), z.lazy(() => ContentUncheckedUpdateWithoutListItemsInputSchema) ]).optional(),
}).strict();

export default ContentUpdateOneRequiredWithoutListItemsNestedInputSchema;
