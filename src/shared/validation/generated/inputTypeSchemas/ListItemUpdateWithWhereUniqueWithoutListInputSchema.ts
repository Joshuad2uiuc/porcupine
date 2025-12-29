import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ListItemWhereUniqueInputSchema } from './ListItemWhereUniqueInputSchema';
import { ListItemUpdateWithoutListInputSchema } from './ListItemUpdateWithoutListInputSchema';
import { ListItemUncheckedUpdateWithoutListInputSchema } from './ListItemUncheckedUpdateWithoutListInputSchema';

export const ListItemUpdateWithWhereUniqueWithoutListInputSchema: z.ZodType<Prisma.ListItemUpdateWithWhereUniqueWithoutListInput> = z.object({
  where: z.lazy(() => ListItemWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => ListItemUpdateWithoutListInputSchema), z.lazy(() => ListItemUncheckedUpdateWithoutListInputSchema) ]),
}).strict();

export default ListItemUpdateWithWhereUniqueWithoutListInputSchema;
