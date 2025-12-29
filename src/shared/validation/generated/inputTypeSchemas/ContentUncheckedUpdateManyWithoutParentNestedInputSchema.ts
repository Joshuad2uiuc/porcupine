import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentCreateWithoutParentInputSchema } from './ContentCreateWithoutParentInputSchema';
import { ContentUncheckedCreateWithoutParentInputSchema } from './ContentUncheckedCreateWithoutParentInputSchema';
import { ContentCreateOrConnectWithoutParentInputSchema } from './ContentCreateOrConnectWithoutParentInputSchema';
import { ContentUpsertWithWhereUniqueWithoutParentInputSchema } from './ContentUpsertWithWhereUniqueWithoutParentInputSchema';
import { ContentCreateManyParentInputEnvelopeSchema } from './ContentCreateManyParentInputEnvelopeSchema';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';
import { ContentUpdateWithWhereUniqueWithoutParentInputSchema } from './ContentUpdateWithWhereUniqueWithoutParentInputSchema';
import { ContentUpdateManyWithWhereWithoutParentInputSchema } from './ContentUpdateManyWithWhereWithoutParentInputSchema';
import { ContentScalarWhereInputSchema } from './ContentScalarWhereInputSchema';

export const ContentUncheckedUpdateManyWithoutParentNestedInputSchema: z.ZodType<Prisma.ContentUncheckedUpdateManyWithoutParentNestedInput> = z.object({
  create: z.union([ z.lazy(() => ContentCreateWithoutParentInputSchema), z.lazy(() => ContentCreateWithoutParentInputSchema).array(), z.lazy(() => ContentUncheckedCreateWithoutParentInputSchema), z.lazy(() => ContentUncheckedCreateWithoutParentInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => ContentCreateOrConnectWithoutParentInputSchema), z.lazy(() => ContentCreateOrConnectWithoutParentInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => ContentUpsertWithWhereUniqueWithoutParentInputSchema), z.lazy(() => ContentUpsertWithWhereUniqueWithoutParentInputSchema).array() ]).optional(),
  createMany: z.lazy(() => ContentCreateManyParentInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => ContentWhereUniqueInputSchema), z.lazy(() => ContentWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => ContentWhereUniqueInputSchema), z.lazy(() => ContentWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => ContentWhereUniqueInputSchema), z.lazy(() => ContentWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => ContentWhereUniqueInputSchema), z.lazy(() => ContentWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => ContentUpdateWithWhereUniqueWithoutParentInputSchema), z.lazy(() => ContentUpdateWithWhereUniqueWithoutParentInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => ContentUpdateManyWithWhereWithoutParentInputSchema), z.lazy(() => ContentUpdateManyWithWhereWithoutParentInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => ContentScalarWhereInputSchema), z.lazy(() => ContentScalarWhereInputSchema).array() ]).optional(),
}).strict();

export default ContentUncheckedUpdateManyWithoutParentNestedInputSchema;
