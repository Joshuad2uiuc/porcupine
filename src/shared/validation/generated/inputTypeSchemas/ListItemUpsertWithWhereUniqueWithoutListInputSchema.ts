import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ListItemWhereUniqueInputSchema } from './ListItemWhereUniqueInputSchema';
import { ListItemUpdateWithoutListInputSchema } from './ListItemUpdateWithoutListInputSchema';
import { ListItemUncheckedUpdateWithoutListInputSchema } from './ListItemUncheckedUpdateWithoutListInputSchema';
import { ListItemCreateWithoutListInputSchema } from './ListItemCreateWithoutListInputSchema';
import { ListItemUncheckedCreateWithoutListInputSchema } from './ListItemUncheckedCreateWithoutListInputSchema';

export const ListItemUpsertWithWhereUniqueWithoutListInputSchema: z.ZodType<Prisma.ListItemUpsertWithWhereUniqueWithoutListInput> = z.object({
  where: z.lazy(() => ListItemWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => ListItemUpdateWithoutListInputSchema), z.lazy(() => ListItemUncheckedUpdateWithoutListInputSchema) ]),
  create: z.union([ z.lazy(() => ListItemCreateWithoutListInputSchema), z.lazy(() => ListItemUncheckedCreateWithoutListInputSchema) ]),
}).strict();

export default ListItemUpsertWithWhereUniqueWithoutListInputSchema;
