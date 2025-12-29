import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ListItemWhereUniqueInputSchema } from './ListItemWhereUniqueInputSchema';
import { ListItemUpdateWithoutContentInputSchema } from './ListItemUpdateWithoutContentInputSchema';
import { ListItemUncheckedUpdateWithoutContentInputSchema } from './ListItemUncheckedUpdateWithoutContentInputSchema';
import { ListItemCreateWithoutContentInputSchema } from './ListItemCreateWithoutContentInputSchema';
import { ListItemUncheckedCreateWithoutContentInputSchema } from './ListItemUncheckedCreateWithoutContentInputSchema';

export const ListItemUpsertWithWhereUniqueWithoutContentInputSchema: z.ZodType<Prisma.ListItemUpsertWithWhereUniqueWithoutContentInput> = z.object({
  where: z.lazy(() => ListItemWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => ListItemUpdateWithoutContentInputSchema), z.lazy(() => ListItemUncheckedUpdateWithoutContentInputSchema) ]),
  create: z.union([ z.lazy(() => ListItemCreateWithoutContentInputSchema), z.lazy(() => ListItemUncheckedCreateWithoutContentInputSchema) ]),
}).strict();

export default ListItemUpsertWithWhereUniqueWithoutContentInputSchema;
