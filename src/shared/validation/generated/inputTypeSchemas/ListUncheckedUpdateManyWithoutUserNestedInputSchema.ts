import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ListCreateWithoutUserInputSchema } from './ListCreateWithoutUserInputSchema';
import { ListUncheckedCreateWithoutUserInputSchema } from './ListUncheckedCreateWithoutUserInputSchema';
import { ListCreateOrConnectWithoutUserInputSchema } from './ListCreateOrConnectWithoutUserInputSchema';
import { ListUpsertWithWhereUniqueWithoutUserInputSchema } from './ListUpsertWithWhereUniqueWithoutUserInputSchema';
import { ListCreateManyUserInputEnvelopeSchema } from './ListCreateManyUserInputEnvelopeSchema';
import { ListWhereUniqueInputSchema } from './ListWhereUniqueInputSchema';
import { ListUpdateWithWhereUniqueWithoutUserInputSchema } from './ListUpdateWithWhereUniqueWithoutUserInputSchema';
import { ListUpdateManyWithWhereWithoutUserInputSchema } from './ListUpdateManyWithWhereWithoutUserInputSchema';
import { ListScalarWhereInputSchema } from './ListScalarWhereInputSchema';

export const ListUncheckedUpdateManyWithoutUserNestedInputSchema: z.ZodType<Prisma.ListUncheckedUpdateManyWithoutUserNestedInput> = z.object({
  create: z.union([ z.lazy(() => ListCreateWithoutUserInputSchema), z.lazy(() => ListCreateWithoutUserInputSchema).array(), z.lazy(() => ListUncheckedCreateWithoutUserInputSchema), z.lazy(() => ListUncheckedCreateWithoutUserInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => ListCreateOrConnectWithoutUserInputSchema), z.lazy(() => ListCreateOrConnectWithoutUserInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => ListUpsertWithWhereUniqueWithoutUserInputSchema), z.lazy(() => ListUpsertWithWhereUniqueWithoutUserInputSchema).array() ]).optional(),
  createMany: z.lazy(() => ListCreateManyUserInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => ListWhereUniqueInputSchema), z.lazy(() => ListWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => ListWhereUniqueInputSchema), z.lazy(() => ListWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => ListWhereUniqueInputSchema), z.lazy(() => ListWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => ListWhereUniqueInputSchema), z.lazy(() => ListWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => ListUpdateWithWhereUniqueWithoutUserInputSchema), z.lazy(() => ListUpdateWithWhereUniqueWithoutUserInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => ListUpdateManyWithWhereWithoutUserInputSchema), z.lazy(() => ListUpdateManyWithWhereWithoutUserInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => ListScalarWhereInputSchema), z.lazy(() => ListScalarWhereInputSchema).array() ]).optional(),
}).strict();

export default ListUncheckedUpdateManyWithoutUserNestedInputSchema;
