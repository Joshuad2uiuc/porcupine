import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ListWhereInputSchema } from './ListWhereInputSchema';
import { ListUpdateWithoutItemsInputSchema } from './ListUpdateWithoutItemsInputSchema';
import { ListUncheckedUpdateWithoutItemsInputSchema } from './ListUncheckedUpdateWithoutItemsInputSchema';

export const ListUpdateToOneWithWhereWithoutItemsInputSchema: z.ZodType<Prisma.ListUpdateToOneWithWhereWithoutItemsInput> = z.object({
  where: z.lazy(() => ListWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => ListUpdateWithoutItemsInputSchema), z.lazy(() => ListUncheckedUpdateWithoutItemsInputSchema) ]),
}).strict();

export default ListUpdateToOneWithWhereWithoutItemsInputSchema;
