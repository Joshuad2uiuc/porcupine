import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { LibraryItemCreateWithoutUserInputSchema } from './LibraryItemCreateWithoutUserInputSchema';
import { LibraryItemUncheckedCreateWithoutUserInputSchema } from './LibraryItemUncheckedCreateWithoutUserInputSchema';
import { LibraryItemCreateOrConnectWithoutUserInputSchema } from './LibraryItemCreateOrConnectWithoutUserInputSchema';
import { LibraryItemUpsertWithWhereUniqueWithoutUserInputSchema } from './LibraryItemUpsertWithWhereUniqueWithoutUserInputSchema';
import { LibraryItemCreateManyUserInputEnvelopeSchema } from './LibraryItemCreateManyUserInputEnvelopeSchema';
import { LibraryItemWhereUniqueInputSchema } from './LibraryItemWhereUniqueInputSchema';
import { LibraryItemUpdateWithWhereUniqueWithoutUserInputSchema } from './LibraryItemUpdateWithWhereUniqueWithoutUserInputSchema';
import { LibraryItemUpdateManyWithWhereWithoutUserInputSchema } from './LibraryItemUpdateManyWithWhereWithoutUserInputSchema';
import { LibraryItemScalarWhereInputSchema } from './LibraryItemScalarWhereInputSchema';

export const LibraryItemUncheckedUpdateManyWithoutUserNestedInputSchema: z.ZodType<Prisma.LibraryItemUncheckedUpdateManyWithoutUserNestedInput> = z.object({
  create: z.union([ z.lazy(() => LibraryItemCreateWithoutUserInputSchema), z.lazy(() => LibraryItemCreateWithoutUserInputSchema).array(), z.lazy(() => LibraryItemUncheckedCreateWithoutUserInputSchema), z.lazy(() => LibraryItemUncheckedCreateWithoutUserInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => LibraryItemCreateOrConnectWithoutUserInputSchema), z.lazy(() => LibraryItemCreateOrConnectWithoutUserInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => LibraryItemUpsertWithWhereUniqueWithoutUserInputSchema), z.lazy(() => LibraryItemUpsertWithWhereUniqueWithoutUserInputSchema).array() ]).optional(),
  createMany: z.lazy(() => LibraryItemCreateManyUserInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => LibraryItemWhereUniqueInputSchema), z.lazy(() => LibraryItemWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => LibraryItemWhereUniqueInputSchema), z.lazy(() => LibraryItemWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => LibraryItemWhereUniqueInputSchema), z.lazy(() => LibraryItemWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => LibraryItemWhereUniqueInputSchema), z.lazy(() => LibraryItemWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => LibraryItemUpdateWithWhereUniqueWithoutUserInputSchema), z.lazy(() => LibraryItemUpdateWithWhereUniqueWithoutUserInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => LibraryItemUpdateManyWithWhereWithoutUserInputSchema), z.lazy(() => LibraryItemUpdateManyWithWhereWithoutUserInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => LibraryItemScalarWhereInputSchema), z.lazy(() => LibraryItemScalarWhereInputSchema).array() ]).optional(),
}).strict();

export default LibraryItemUncheckedUpdateManyWithoutUserNestedInputSchema;
