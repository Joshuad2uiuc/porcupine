import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';
import { ContentUpdateWithoutFirstCatalogUserInputSchema } from './ContentUpdateWithoutFirstCatalogUserInputSchema';
import { ContentUncheckedUpdateWithoutFirstCatalogUserInputSchema } from './ContentUncheckedUpdateWithoutFirstCatalogUserInputSchema';

export const ContentUpdateWithWhereUniqueWithoutFirstCatalogUserInputSchema: z.ZodType<Prisma.ContentUpdateWithWhereUniqueWithoutFirstCatalogUserInput> = z.object({
  where: z.lazy(() => ContentWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => ContentUpdateWithoutFirstCatalogUserInputSchema), z.lazy(() => ContentUncheckedUpdateWithoutFirstCatalogUserInputSchema) ]),
}).strict();

export default ContentUpdateWithWhereUniqueWithoutFirstCatalogUserInputSchema;
