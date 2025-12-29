import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ListCreateNestedOneWithoutItemsInputSchema } from './ListCreateNestedOneWithoutItemsInputSchema';

export const ListItemCreateWithoutContentInputSchema: z.ZodType<Prisma.ListItemCreateWithoutContentInput> = z.object({
  position: z.string(),
  addedAt: z.coerce.date().optional(),
  list: z.lazy(() => ListCreateNestedOneWithoutItemsInputSchema),
}).strict();

export default ListItemCreateWithoutContentInputSchema;
