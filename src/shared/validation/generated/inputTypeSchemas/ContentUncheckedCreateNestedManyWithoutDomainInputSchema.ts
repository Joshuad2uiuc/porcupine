import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentCreateWithoutDomainInputSchema } from './ContentCreateWithoutDomainInputSchema';
import { ContentUncheckedCreateWithoutDomainInputSchema } from './ContentUncheckedCreateWithoutDomainInputSchema';
import { ContentCreateOrConnectWithoutDomainInputSchema } from './ContentCreateOrConnectWithoutDomainInputSchema';
import { ContentCreateManyDomainInputEnvelopeSchema } from './ContentCreateManyDomainInputEnvelopeSchema';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';

export const ContentUncheckedCreateNestedManyWithoutDomainInputSchema: z.ZodType<Prisma.ContentUncheckedCreateNestedManyWithoutDomainInput> = z.object({
  create: z.union([ z.lazy(() => ContentCreateWithoutDomainInputSchema), z.lazy(() => ContentCreateWithoutDomainInputSchema).array(), z.lazy(() => ContentUncheckedCreateWithoutDomainInputSchema), z.lazy(() => ContentUncheckedCreateWithoutDomainInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => ContentCreateOrConnectWithoutDomainInputSchema), z.lazy(() => ContentCreateOrConnectWithoutDomainInputSchema).array() ]).optional(),
  createMany: z.lazy(() => ContentCreateManyDomainInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => ContentWhereUniqueInputSchema), z.lazy(() => ContentWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export default ContentUncheckedCreateNestedManyWithoutDomainInputSchema;
