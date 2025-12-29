import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentScalarWhereInputSchema } from './ContentScalarWhereInputSchema';
import { ContentUpdateManyMutationInputSchema } from './ContentUpdateManyMutationInputSchema';
import { ContentUncheckedUpdateManyWithoutDomainInputSchema } from './ContentUncheckedUpdateManyWithoutDomainInputSchema';

export const ContentUpdateManyWithWhereWithoutDomainInputSchema: z.ZodType<Prisma.ContentUpdateManyWithWhereWithoutDomainInput> = z.object({
  where: z.lazy(() => ContentScalarWhereInputSchema),
  data: z.union([ z.lazy(() => ContentUpdateManyMutationInputSchema), z.lazy(() => ContentUncheckedUpdateManyWithoutDomainInputSchema) ]),
}).strict();

export default ContentUpdateManyWithWhereWithoutDomainInputSchema;
