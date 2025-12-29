import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';
import { ContentUpdateWithoutDomainInputSchema } from './ContentUpdateWithoutDomainInputSchema';
import { ContentUncheckedUpdateWithoutDomainInputSchema } from './ContentUncheckedUpdateWithoutDomainInputSchema';
import { ContentCreateWithoutDomainInputSchema } from './ContentCreateWithoutDomainInputSchema';
import { ContentUncheckedCreateWithoutDomainInputSchema } from './ContentUncheckedCreateWithoutDomainInputSchema';

export const ContentUpsertWithWhereUniqueWithoutDomainInputSchema: z.ZodType<Prisma.ContentUpsertWithWhereUniqueWithoutDomainInput> = z.object({
  where: z.lazy(() => ContentWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => ContentUpdateWithoutDomainInputSchema), z.lazy(() => ContentUncheckedUpdateWithoutDomainInputSchema) ]),
  create: z.union([ z.lazy(() => ContentCreateWithoutDomainInputSchema), z.lazy(() => ContentUncheckedCreateWithoutDomainInputSchema) ]),
}).strict();

export default ContentUpsertWithWhereUniqueWithoutDomainInputSchema;
