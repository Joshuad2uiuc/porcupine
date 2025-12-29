import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ListItemCreateWithoutListInputSchema } from './ListItemCreateWithoutListInputSchema';
import { ListItemUncheckedCreateWithoutListInputSchema } from './ListItemUncheckedCreateWithoutListInputSchema';
import { ListItemCreateOrConnectWithoutListInputSchema } from './ListItemCreateOrConnectWithoutListInputSchema';
import { ListItemUpsertWithWhereUniqueWithoutListInputSchema } from './ListItemUpsertWithWhereUniqueWithoutListInputSchema';
import { ListItemCreateManyListInputEnvelopeSchema } from './ListItemCreateManyListInputEnvelopeSchema';
import { ListItemWhereUniqueInputSchema } from './ListItemWhereUniqueInputSchema';
import { ListItemUpdateWithWhereUniqueWithoutListInputSchema } from './ListItemUpdateWithWhereUniqueWithoutListInputSchema';
import { ListItemUpdateManyWithWhereWithoutListInputSchema } from './ListItemUpdateManyWithWhereWithoutListInputSchema';
import { ListItemScalarWhereInputSchema } from './ListItemScalarWhereInputSchema';

export const ListItemUncheckedUpdateManyWithoutListNestedInputSchema: z.ZodType<Prisma.ListItemUncheckedUpdateManyWithoutListNestedInput> = z.object({
  create: z.union([ z.lazy(() => ListItemCreateWithoutListInputSchema), z.lazy(() => ListItemCreateWithoutListInputSchema).array(), z.lazy(() => ListItemUncheckedCreateWithoutListInputSchema), z.lazy(() => ListItemUncheckedCreateWithoutListInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => ListItemCreateOrConnectWithoutListInputSchema), z.lazy(() => ListItemCreateOrConnectWithoutListInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => ListItemUpsertWithWhereUniqueWithoutListInputSchema), z.lazy(() => ListItemUpsertWithWhereUniqueWithoutListInputSchema).array() ]).optional(),
  createMany: z.lazy(() => ListItemCreateManyListInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => ListItemWhereUniqueInputSchema), z.lazy(() => ListItemWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => ListItemWhereUniqueInputSchema), z.lazy(() => ListItemWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => ListItemWhereUniqueInputSchema), z.lazy(() => ListItemWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => ListItemWhereUniqueInputSchema), z.lazy(() => ListItemWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => ListItemUpdateWithWhereUniqueWithoutListInputSchema), z.lazy(() => ListItemUpdateWithWhereUniqueWithoutListInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => ListItemUpdateManyWithWhereWithoutListInputSchema), z.lazy(() => ListItemUpdateManyWithWhereWithoutListInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => ListItemScalarWhereInputSchema), z.lazy(() => ListItemScalarWhereInputSchema).array() ]).optional(),
}).strict();

export default ListItemUncheckedUpdateManyWithoutListNestedInputSchema;
