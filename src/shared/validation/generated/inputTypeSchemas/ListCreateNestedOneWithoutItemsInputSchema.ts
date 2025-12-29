import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ListCreateWithoutItemsInputSchema } from './ListCreateWithoutItemsInputSchema';
import { ListUncheckedCreateWithoutItemsInputSchema } from './ListUncheckedCreateWithoutItemsInputSchema';
import { ListCreateOrConnectWithoutItemsInputSchema } from './ListCreateOrConnectWithoutItemsInputSchema';
import { ListWhereUniqueInputSchema } from './ListWhereUniqueInputSchema';

export const ListCreateNestedOneWithoutItemsInputSchema: z.ZodType<Prisma.ListCreateNestedOneWithoutItemsInput> = z.object({
  create: z.union([ z.lazy(() => ListCreateWithoutItemsInputSchema), z.lazy(() => ListUncheckedCreateWithoutItemsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => ListCreateOrConnectWithoutItemsInputSchema).optional(),
  connect: z.lazy(() => ListWhereUniqueInputSchema).optional(),
}).strict();

export default ListCreateNestedOneWithoutItemsInputSchema;
