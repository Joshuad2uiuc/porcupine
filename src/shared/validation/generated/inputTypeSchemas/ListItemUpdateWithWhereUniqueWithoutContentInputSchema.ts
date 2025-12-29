import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ListItemWhereUniqueInputSchema } from './ListItemWhereUniqueInputSchema';
import { ListItemUpdateWithoutContentInputSchema } from './ListItemUpdateWithoutContentInputSchema';
import { ListItemUncheckedUpdateWithoutContentInputSchema } from './ListItemUncheckedUpdateWithoutContentInputSchema';

export const ListItemUpdateWithWhereUniqueWithoutContentInputSchema: z.ZodType<Prisma.ListItemUpdateWithWhereUniqueWithoutContentInput> = z.object({
  where: z.lazy(() => ListItemWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => ListItemUpdateWithoutContentInputSchema), z.lazy(() => ListItemUncheckedUpdateWithoutContentInputSchema) ]),
}).strict();

export default ListItemUpdateWithWhereUniqueWithoutContentInputSchema;
