import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ListItemCreateWithoutContentInputSchema } from './ListItemCreateWithoutContentInputSchema';
import { ListItemUncheckedCreateWithoutContentInputSchema } from './ListItemUncheckedCreateWithoutContentInputSchema';
import { ListItemCreateOrConnectWithoutContentInputSchema } from './ListItemCreateOrConnectWithoutContentInputSchema';
import { ListItemUpsertWithWhereUniqueWithoutContentInputSchema } from './ListItemUpsertWithWhereUniqueWithoutContentInputSchema';
import { ListItemCreateManyContentInputEnvelopeSchema } from './ListItemCreateManyContentInputEnvelopeSchema';
import { ListItemWhereUniqueInputSchema } from './ListItemWhereUniqueInputSchema';
import { ListItemUpdateWithWhereUniqueWithoutContentInputSchema } from './ListItemUpdateWithWhereUniqueWithoutContentInputSchema';
import { ListItemUpdateManyWithWhereWithoutContentInputSchema } from './ListItemUpdateManyWithWhereWithoutContentInputSchema';
import { ListItemScalarWhereInputSchema } from './ListItemScalarWhereInputSchema';

export const ListItemUncheckedUpdateManyWithoutContentNestedInputSchema: z.ZodType<Prisma.ListItemUncheckedUpdateManyWithoutContentNestedInput> = z.object({
  create: z.union([ z.lazy(() => ListItemCreateWithoutContentInputSchema), z.lazy(() => ListItemCreateWithoutContentInputSchema).array(), z.lazy(() => ListItemUncheckedCreateWithoutContentInputSchema), z.lazy(() => ListItemUncheckedCreateWithoutContentInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => ListItemCreateOrConnectWithoutContentInputSchema), z.lazy(() => ListItemCreateOrConnectWithoutContentInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => ListItemUpsertWithWhereUniqueWithoutContentInputSchema), z.lazy(() => ListItemUpsertWithWhereUniqueWithoutContentInputSchema).array() ]).optional(),
  createMany: z.lazy(() => ListItemCreateManyContentInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => ListItemWhereUniqueInputSchema), z.lazy(() => ListItemWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => ListItemWhereUniqueInputSchema), z.lazy(() => ListItemWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => ListItemWhereUniqueInputSchema), z.lazy(() => ListItemWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => ListItemWhereUniqueInputSchema), z.lazy(() => ListItemWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => ListItemUpdateWithWhereUniqueWithoutContentInputSchema), z.lazy(() => ListItemUpdateWithWhereUniqueWithoutContentInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => ListItemUpdateManyWithWhereWithoutContentInputSchema), z.lazy(() => ListItemUpdateManyWithWhereWithoutContentInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => ListItemScalarWhereInputSchema), z.lazy(() => ListItemScalarWhereInputSchema).array() ]).optional(),
}).strict();

export default ListItemUncheckedUpdateManyWithoutContentNestedInputSchema;
