import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ListItemScalarWhereInputSchema } from './ListItemScalarWhereInputSchema';
import { ListItemUpdateManyMutationInputSchema } from './ListItemUpdateManyMutationInputSchema';
import { ListItemUncheckedUpdateManyWithoutListInputSchema } from './ListItemUncheckedUpdateManyWithoutListInputSchema';

export const ListItemUpdateManyWithWhereWithoutListInputSchema: z.ZodType<Prisma.ListItemUpdateManyWithWhereWithoutListInput> = z.object({
  where: z.lazy(() => ListItemScalarWhereInputSchema),
  data: z.union([ z.lazy(() => ListItemUpdateManyMutationInputSchema), z.lazy(() => ListItemUncheckedUpdateManyWithoutListInputSchema) ]),
}).strict();

export default ListItemUpdateManyWithWhereWithoutListInputSchema;
