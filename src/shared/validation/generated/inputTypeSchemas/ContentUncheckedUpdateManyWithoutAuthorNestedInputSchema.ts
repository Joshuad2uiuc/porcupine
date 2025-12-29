import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentCreateWithoutAuthorInputSchema } from './ContentCreateWithoutAuthorInputSchema';
import { ContentUncheckedCreateWithoutAuthorInputSchema } from './ContentUncheckedCreateWithoutAuthorInputSchema';
import { ContentCreateOrConnectWithoutAuthorInputSchema } from './ContentCreateOrConnectWithoutAuthorInputSchema';
import { ContentUpsertWithWhereUniqueWithoutAuthorInputSchema } from './ContentUpsertWithWhereUniqueWithoutAuthorInputSchema';
import { ContentCreateManyAuthorInputEnvelopeSchema } from './ContentCreateManyAuthorInputEnvelopeSchema';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';
import { ContentUpdateWithWhereUniqueWithoutAuthorInputSchema } from './ContentUpdateWithWhereUniqueWithoutAuthorInputSchema';
import { ContentUpdateManyWithWhereWithoutAuthorInputSchema } from './ContentUpdateManyWithWhereWithoutAuthorInputSchema';
import { ContentScalarWhereInputSchema } from './ContentScalarWhereInputSchema';

export const ContentUncheckedUpdateManyWithoutAuthorNestedInputSchema: z.ZodType<Prisma.ContentUncheckedUpdateManyWithoutAuthorNestedInput> = z.object({
  create: z.union([ z.lazy(() => ContentCreateWithoutAuthorInputSchema), z.lazy(() => ContentCreateWithoutAuthorInputSchema).array(), z.lazy(() => ContentUncheckedCreateWithoutAuthorInputSchema), z.lazy(() => ContentUncheckedCreateWithoutAuthorInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => ContentCreateOrConnectWithoutAuthorInputSchema), z.lazy(() => ContentCreateOrConnectWithoutAuthorInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => ContentUpsertWithWhereUniqueWithoutAuthorInputSchema), z.lazy(() => ContentUpsertWithWhereUniqueWithoutAuthorInputSchema).array() ]).optional(),
  createMany: z.lazy(() => ContentCreateManyAuthorInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => ContentWhereUniqueInputSchema), z.lazy(() => ContentWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => ContentWhereUniqueInputSchema), z.lazy(() => ContentWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => ContentWhereUniqueInputSchema), z.lazy(() => ContentWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => ContentWhereUniqueInputSchema), z.lazy(() => ContentWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => ContentUpdateWithWhereUniqueWithoutAuthorInputSchema), z.lazy(() => ContentUpdateWithWhereUniqueWithoutAuthorInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => ContentUpdateManyWithWhereWithoutAuthorInputSchema), z.lazy(() => ContentUpdateManyWithWhereWithoutAuthorInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => ContentScalarWhereInputSchema), z.lazy(() => ContentScalarWhereInputSchema).array() ]).optional(),
}).strict();

export default ContentUncheckedUpdateManyWithoutAuthorNestedInputSchema;
