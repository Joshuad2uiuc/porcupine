import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';
import { ContentUpdateWithoutDomainInputSchema } from './ContentUpdateWithoutDomainInputSchema';
import { ContentUncheckedUpdateWithoutDomainInputSchema } from './ContentUncheckedUpdateWithoutDomainInputSchema';

export const ContentUpdateWithWhereUniqueWithoutDomainInputSchema: z.ZodType<Prisma.ContentUpdateWithWhereUniqueWithoutDomainInput> = z.object({
  where: z.lazy(() => ContentWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => ContentUpdateWithoutDomainInputSchema), z.lazy(() => ContentUncheckedUpdateWithoutDomainInputSchema) ]),
}).strict();

export default ContentUpdateWithWhereUniqueWithoutDomainInputSchema;
