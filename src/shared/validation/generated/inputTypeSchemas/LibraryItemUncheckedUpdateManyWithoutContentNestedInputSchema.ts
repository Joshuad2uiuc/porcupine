import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { LibraryItemCreateWithoutContentInputSchema } from './LibraryItemCreateWithoutContentInputSchema';
import { LibraryItemUncheckedCreateWithoutContentInputSchema } from './LibraryItemUncheckedCreateWithoutContentInputSchema';
import { LibraryItemCreateOrConnectWithoutContentInputSchema } from './LibraryItemCreateOrConnectWithoutContentInputSchema';
import { LibraryItemUpsertWithWhereUniqueWithoutContentInputSchema } from './LibraryItemUpsertWithWhereUniqueWithoutContentInputSchema';
import { LibraryItemCreateManyContentInputEnvelopeSchema } from './LibraryItemCreateManyContentInputEnvelopeSchema';
import { LibraryItemWhereUniqueInputSchema } from './LibraryItemWhereUniqueInputSchema';
import { LibraryItemUpdateWithWhereUniqueWithoutContentInputSchema } from './LibraryItemUpdateWithWhereUniqueWithoutContentInputSchema';
import { LibraryItemUpdateManyWithWhereWithoutContentInputSchema } from './LibraryItemUpdateManyWithWhereWithoutContentInputSchema';
import { LibraryItemScalarWhereInputSchema } from './LibraryItemScalarWhereInputSchema';

export const LibraryItemUncheckedUpdateManyWithoutContentNestedInputSchema: z.ZodType<Prisma.LibraryItemUncheckedUpdateManyWithoutContentNestedInput> = z.object({
  create: z.union([ z.lazy(() => LibraryItemCreateWithoutContentInputSchema), z.lazy(() => LibraryItemCreateWithoutContentInputSchema).array(), z.lazy(() => LibraryItemUncheckedCreateWithoutContentInputSchema), z.lazy(() => LibraryItemUncheckedCreateWithoutContentInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => LibraryItemCreateOrConnectWithoutContentInputSchema), z.lazy(() => LibraryItemCreateOrConnectWithoutContentInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => LibraryItemUpsertWithWhereUniqueWithoutContentInputSchema), z.lazy(() => LibraryItemUpsertWithWhereUniqueWithoutContentInputSchema).array() ]).optional(),
  createMany: z.lazy(() => LibraryItemCreateManyContentInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => LibraryItemWhereUniqueInputSchema), z.lazy(() => LibraryItemWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => LibraryItemWhereUniqueInputSchema), z.lazy(() => LibraryItemWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => LibraryItemWhereUniqueInputSchema), z.lazy(() => LibraryItemWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => LibraryItemWhereUniqueInputSchema), z.lazy(() => LibraryItemWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => LibraryItemUpdateWithWhereUniqueWithoutContentInputSchema), z.lazy(() => LibraryItemUpdateWithWhereUniqueWithoutContentInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => LibraryItemUpdateManyWithWhereWithoutContentInputSchema), z.lazy(() => LibraryItemUpdateManyWithWhereWithoutContentInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => LibraryItemScalarWhereInputSchema), z.lazy(() => LibraryItemScalarWhereInputSchema).array() ]).optional(),
}).strict();

export default LibraryItemUncheckedUpdateManyWithoutContentNestedInputSchema;
