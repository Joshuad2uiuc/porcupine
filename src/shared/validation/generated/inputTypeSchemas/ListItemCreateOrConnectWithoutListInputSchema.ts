import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ListItemWhereUniqueInputSchema } from './ListItemWhereUniqueInputSchema';
import { ListItemCreateWithoutListInputSchema } from './ListItemCreateWithoutListInputSchema';
import { ListItemUncheckedCreateWithoutListInputSchema } from './ListItemUncheckedCreateWithoutListInputSchema';

export const ListItemCreateOrConnectWithoutListInputSchema: z.ZodType<Prisma.ListItemCreateOrConnectWithoutListInput> = z.object({
  where: z.lazy(() => ListItemWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => ListItemCreateWithoutListInputSchema), z.lazy(() => ListItemUncheckedCreateWithoutListInputSchema) ]),
}).strict();

export default ListItemCreateOrConnectWithoutListInputSchema;
