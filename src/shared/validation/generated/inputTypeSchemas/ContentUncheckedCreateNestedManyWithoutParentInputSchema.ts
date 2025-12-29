import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentCreateWithoutParentInputSchema } from './ContentCreateWithoutParentInputSchema';
import { ContentUncheckedCreateWithoutParentInputSchema } from './ContentUncheckedCreateWithoutParentInputSchema';
import { ContentCreateOrConnectWithoutParentInputSchema } from './ContentCreateOrConnectWithoutParentInputSchema';
import { ContentCreateManyParentInputEnvelopeSchema } from './ContentCreateManyParentInputEnvelopeSchema';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';

export const ContentUncheckedCreateNestedManyWithoutParentInputSchema: z.ZodType<Prisma.ContentUncheckedCreateNestedManyWithoutParentInput> = z.object({
  create: z.union([ z.lazy(() => ContentCreateWithoutParentInputSchema), z.lazy(() => ContentCreateWithoutParentInputSchema).array(), z.lazy(() => ContentUncheckedCreateWithoutParentInputSchema), z.lazy(() => ContentUncheckedCreateWithoutParentInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => ContentCreateOrConnectWithoutParentInputSchema), z.lazy(() => ContentCreateOrConnectWithoutParentInputSchema).array() ]).optional(),
  createMany: z.lazy(() => ContentCreateManyParentInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => ContentWhereUniqueInputSchema), z.lazy(() => ContentWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export default ContentUncheckedCreateNestedManyWithoutParentInputSchema;
