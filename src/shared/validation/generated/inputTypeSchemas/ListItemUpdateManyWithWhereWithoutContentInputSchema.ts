import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ListItemScalarWhereInputSchema } from './ListItemScalarWhereInputSchema';
import { ListItemUpdateManyMutationInputSchema } from './ListItemUpdateManyMutationInputSchema';
import { ListItemUncheckedUpdateManyWithoutContentInputSchema } from './ListItemUncheckedUpdateManyWithoutContentInputSchema';

export const ListItemUpdateManyWithWhereWithoutContentInputSchema: z.ZodType<Prisma.ListItemUpdateManyWithWhereWithoutContentInput> = z.object({
  where: z.lazy(() => ListItemScalarWhereInputSchema),
  data: z.union([ z.lazy(() => ListItemUpdateManyMutationInputSchema), z.lazy(() => ListItemUncheckedUpdateManyWithoutContentInputSchema) ]),
}).strict();

export default ListItemUpdateManyWithWhereWithoutContentInputSchema;
