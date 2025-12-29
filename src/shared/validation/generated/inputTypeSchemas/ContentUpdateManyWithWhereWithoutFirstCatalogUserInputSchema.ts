import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentScalarWhereInputSchema } from './ContentScalarWhereInputSchema';
import { ContentUpdateManyMutationInputSchema } from './ContentUpdateManyMutationInputSchema';
import { ContentUncheckedUpdateManyWithoutFirstCatalogUserInputSchema } from './ContentUncheckedUpdateManyWithoutFirstCatalogUserInputSchema';

export const ContentUpdateManyWithWhereWithoutFirstCatalogUserInputSchema: z.ZodType<Prisma.ContentUpdateManyWithWhereWithoutFirstCatalogUserInput> = z.object({
  where: z.lazy(() => ContentScalarWhereInputSchema),
  data: z.union([ z.lazy(() => ContentUpdateManyMutationInputSchema), z.lazy(() => ContentUncheckedUpdateManyWithoutFirstCatalogUserInputSchema) ]),
}).strict();

export default ContentUpdateManyWithWhereWithoutFirstCatalogUserInputSchema;
