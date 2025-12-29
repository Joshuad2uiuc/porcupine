import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ListUpdateWithoutItemsInputSchema } from './ListUpdateWithoutItemsInputSchema';
import { ListUncheckedUpdateWithoutItemsInputSchema } from './ListUncheckedUpdateWithoutItemsInputSchema';
import { ListCreateWithoutItemsInputSchema } from './ListCreateWithoutItemsInputSchema';
import { ListUncheckedCreateWithoutItemsInputSchema } from './ListUncheckedCreateWithoutItemsInputSchema';
import { ListWhereInputSchema } from './ListWhereInputSchema';

export const ListUpsertWithoutItemsInputSchema: z.ZodType<Prisma.ListUpsertWithoutItemsInput> = z.object({
  update: z.union([ z.lazy(() => ListUpdateWithoutItemsInputSchema), z.lazy(() => ListUncheckedUpdateWithoutItemsInputSchema) ]),
  create: z.union([ z.lazy(() => ListCreateWithoutItemsInputSchema), z.lazy(() => ListUncheckedCreateWithoutItemsInputSchema) ]),
  where: z.lazy(() => ListWhereInputSchema).optional(),
}).strict();

export default ListUpsertWithoutItemsInputSchema;
