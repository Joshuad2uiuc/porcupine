import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentCreateWithoutAuthorInputSchema } from './ContentCreateWithoutAuthorInputSchema';
import { ContentUncheckedCreateWithoutAuthorInputSchema } from './ContentUncheckedCreateWithoutAuthorInputSchema';
import { ContentCreateOrConnectWithoutAuthorInputSchema } from './ContentCreateOrConnectWithoutAuthorInputSchema';
import { ContentCreateManyAuthorInputEnvelopeSchema } from './ContentCreateManyAuthorInputEnvelopeSchema';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';

export const ContentUncheckedCreateNestedManyWithoutAuthorInputSchema: z.ZodType<Prisma.ContentUncheckedCreateNestedManyWithoutAuthorInput> = z.object({
  create: z.union([ z.lazy(() => ContentCreateWithoutAuthorInputSchema), z.lazy(() => ContentCreateWithoutAuthorInputSchema).array(), z.lazy(() => ContentUncheckedCreateWithoutAuthorInputSchema), z.lazy(() => ContentUncheckedCreateWithoutAuthorInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => ContentCreateOrConnectWithoutAuthorInputSchema), z.lazy(() => ContentCreateOrConnectWithoutAuthorInputSchema).array() ]).optional(),
  createMany: z.lazy(() => ContentCreateManyAuthorInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => ContentWhereUniqueInputSchema), z.lazy(() => ContentWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export default ContentUncheckedCreateNestedManyWithoutAuthorInputSchema;
