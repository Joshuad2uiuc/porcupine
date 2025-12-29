import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ListItemWhereUniqueInputSchema } from './ListItemWhereUniqueInputSchema';
import { ListItemCreateWithoutContentInputSchema } from './ListItemCreateWithoutContentInputSchema';
import { ListItemUncheckedCreateWithoutContentInputSchema } from './ListItemUncheckedCreateWithoutContentInputSchema';

export const ListItemCreateOrConnectWithoutContentInputSchema: z.ZodType<Prisma.ListItemCreateOrConnectWithoutContentInput> = z.object({
  where: z.lazy(() => ListItemWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => ListItemCreateWithoutContentInputSchema), z.lazy(() => ListItemUncheckedCreateWithoutContentInputSchema) ]),
}).strict();

export default ListItemCreateOrConnectWithoutContentInputSchema;
