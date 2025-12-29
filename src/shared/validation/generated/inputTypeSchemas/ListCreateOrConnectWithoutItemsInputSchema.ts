import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ListWhereUniqueInputSchema } from './ListWhereUniqueInputSchema';
import { ListCreateWithoutItemsInputSchema } from './ListCreateWithoutItemsInputSchema';
import { ListUncheckedCreateWithoutItemsInputSchema } from './ListUncheckedCreateWithoutItemsInputSchema';

export const ListCreateOrConnectWithoutItemsInputSchema: z.ZodType<Prisma.ListCreateOrConnectWithoutItemsInput> = z.object({
  where: z.lazy(() => ListWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => ListCreateWithoutItemsInputSchema), z.lazy(() => ListUncheckedCreateWithoutItemsInputSchema) ]),
}).strict();

export default ListCreateOrConnectWithoutItemsInputSchema;
