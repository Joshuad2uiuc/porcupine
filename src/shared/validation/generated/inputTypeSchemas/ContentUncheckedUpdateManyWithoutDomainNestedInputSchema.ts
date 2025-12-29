import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentCreateWithoutDomainInputSchema } from './ContentCreateWithoutDomainInputSchema';
import { ContentUncheckedCreateWithoutDomainInputSchema } from './ContentUncheckedCreateWithoutDomainInputSchema';
import { ContentCreateOrConnectWithoutDomainInputSchema } from './ContentCreateOrConnectWithoutDomainInputSchema';
import { ContentUpsertWithWhereUniqueWithoutDomainInputSchema } from './ContentUpsertWithWhereUniqueWithoutDomainInputSchema';
import { ContentCreateManyDomainInputEnvelopeSchema } from './ContentCreateManyDomainInputEnvelopeSchema';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';
import { ContentUpdateWithWhereUniqueWithoutDomainInputSchema } from './ContentUpdateWithWhereUniqueWithoutDomainInputSchema';
import { ContentUpdateManyWithWhereWithoutDomainInputSchema } from './ContentUpdateManyWithWhereWithoutDomainInputSchema';
import { ContentScalarWhereInputSchema } from './ContentScalarWhereInputSchema';

export const ContentUncheckedUpdateManyWithoutDomainNestedInputSchema: z.ZodType<Prisma.ContentUncheckedUpdateManyWithoutDomainNestedInput> = z.object({
  create: z.union([ z.lazy(() => ContentCreateWithoutDomainInputSchema), z.lazy(() => ContentCreateWithoutDomainInputSchema).array(), z.lazy(() => ContentUncheckedCreateWithoutDomainInputSchema), z.lazy(() => ContentUncheckedCreateWithoutDomainInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => ContentCreateOrConnectWithoutDomainInputSchema), z.lazy(() => ContentCreateOrConnectWithoutDomainInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => ContentUpsertWithWhereUniqueWithoutDomainInputSchema), z.lazy(() => ContentUpsertWithWhereUniqueWithoutDomainInputSchema).array() ]).optional(),
  createMany: z.lazy(() => ContentCreateManyDomainInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => ContentWhereUniqueInputSchema), z.lazy(() => ContentWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => ContentWhereUniqueInputSchema), z.lazy(() => ContentWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => ContentWhereUniqueInputSchema), z.lazy(() => ContentWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => ContentWhereUniqueInputSchema), z.lazy(() => ContentWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => ContentUpdateWithWhereUniqueWithoutDomainInputSchema), z.lazy(() => ContentUpdateWithWhereUniqueWithoutDomainInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => ContentUpdateManyWithWhereWithoutDomainInputSchema), z.lazy(() => ContentUpdateManyWithWhereWithoutDomainInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => ContentScalarWhereInputSchema), z.lazy(() => ContentScalarWhereInputSchema).array() ]).optional(),
}).strict();

export default ContentUncheckedUpdateManyWithoutDomainNestedInputSchema;
