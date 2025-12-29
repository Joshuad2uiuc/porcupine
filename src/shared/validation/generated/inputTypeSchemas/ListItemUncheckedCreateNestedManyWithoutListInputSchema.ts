import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ListItemCreateWithoutListInputSchema } from './ListItemCreateWithoutListInputSchema';
import { ListItemUncheckedCreateWithoutListInputSchema } from './ListItemUncheckedCreateWithoutListInputSchema';
import { ListItemCreateOrConnectWithoutListInputSchema } from './ListItemCreateOrConnectWithoutListInputSchema';
import { ListItemCreateManyListInputEnvelopeSchema } from './ListItemCreateManyListInputEnvelopeSchema';
import { ListItemWhereUniqueInputSchema } from './ListItemWhereUniqueInputSchema';

export const ListItemUncheckedCreateNestedManyWithoutListInputSchema: z.ZodType<Prisma.ListItemUncheckedCreateNestedManyWithoutListInput> = z.object({
  create: z.union([ z.lazy(() => ListItemCreateWithoutListInputSchema), z.lazy(() => ListItemCreateWithoutListInputSchema).array(), z.lazy(() => ListItemUncheckedCreateWithoutListInputSchema), z.lazy(() => ListItemUncheckedCreateWithoutListInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => ListItemCreateOrConnectWithoutListInputSchema), z.lazy(() => ListItemCreateOrConnectWithoutListInputSchema).array() ]).optional(),
  createMany: z.lazy(() => ListItemCreateManyListInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => ListItemWhereUniqueInputSchema), z.lazy(() => ListItemWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export default ListItemUncheckedCreateNestedManyWithoutListInputSchema;
