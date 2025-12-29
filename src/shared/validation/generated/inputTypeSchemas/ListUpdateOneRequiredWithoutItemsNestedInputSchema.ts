import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ListCreateWithoutItemsInputSchema } from './ListCreateWithoutItemsInputSchema';
import { ListUncheckedCreateWithoutItemsInputSchema } from './ListUncheckedCreateWithoutItemsInputSchema';
import { ListCreateOrConnectWithoutItemsInputSchema } from './ListCreateOrConnectWithoutItemsInputSchema';
import { ListUpsertWithoutItemsInputSchema } from './ListUpsertWithoutItemsInputSchema';
import { ListWhereUniqueInputSchema } from './ListWhereUniqueInputSchema';
import { ListUpdateToOneWithWhereWithoutItemsInputSchema } from './ListUpdateToOneWithWhereWithoutItemsInputSchema';
import { ListUpdateWithoutItemsInputSchema } from './ListUpdateWithoutItemsInputSchema';
import { ListUncheckedUpdateWithoutItemsInputSchema } from './ListUncheckedUpdateWithoutItemsInputSchema';

export const ListUpdateOneRequiredWithoutItemsNestedInputSchema: z.ZodType<Prisma.ListUpdateOneRequiredWithoutItemsNestedInput> = z.object({
  create: z.union([ z.lazy(() => ListCreateWithoutItemsInputSchema), z.lazy(() => ListUncheckedCreateWithoutItemsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => ListCreateOrConnectWithoutItemsInputSchema).optional(),
  upsert: z.lazy(() => ListUpsertWithoutItemsInputSchema).optional(),
  connect: z.lazy(() => ListWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => ListUpdateToOneWithWhereWithoutItemsInputSchema), z.lazy(() => ListUpdateWithoutItemsInputSchema), z.lazy(() => ListUncheckedUpdateWithoutItemsInputSchema) ]).optional(),
}).strict();

export default ListUpdateOneRequiredWithoutItemsNestedInputSchema;
