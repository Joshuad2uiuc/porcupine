import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';
import { ContentCreateWithoutDomainInputSchema } from './ContentCreateWithoutDomainInputSchema';
import { ContentUncheckedCreateWithoutDomainInputSchema } from './ContentUncheckedCreateWithoutDomainInputSchema';

export const ContentCreateOrConnectWithoutDomainInputSchema: z.ZodType<Prisma.ContentCreateOrConnectWithoutDomainInput> = z.object({
  where: z.lazy(() => ContentWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => ContentCreateWithoutDomainInputSchema), z.lazy(() => ContentUncheckedCreateWithoutDomainInputSchema) ]),
}).strict();

export default ContentCreateOrConnectWithoutDomainInputSchema;
