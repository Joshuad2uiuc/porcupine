import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';
import { ContentUpdateWithoutFirstCatalogUserInputSchema } from './ContentUpdateWithoutFirstCatalogUserInputSchema';
import { ContentUncheckedUpdateWithoutFirstCatalogUserInputSchema } from './ContentUncheckedUpdateWithoutFirstCatalogUserInputSchema';
import { ContentCreateWithoutFirstCatalogUserInputSchema } from './ContentCreateWithoutFirstCatalogUserInputSchema';
import { ContentUncheckedCreateWithoutFirstCatalogUserInputSchema } from './ContentUncheckedCreateWithoutFirstCatalogUserInputSchema';

export const ContentUpsertWithWhereUniqueWithoutFirstCatalogUserInputSchema: z.ZodType<Prisma.ContentUpsertWithWhereUniqueWithoutFirstCatalogUserInput> = z.object({
  where: z.lazy(() => ContentWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => ContentUpdateWithoutFirstCatalogUserInputSchema), z.lazy(() => ContentUncheckedUpdateWithoutFirstCatalogUserInputSchema) ]),
  create: z.union([ z.lazy(() => ContentCreateWithoutFirstCatalogUserInputSchema), z.lazy(() => ContentUncheckedCreateWithoutFirstCatalogUserInputSchema) ]),
}).strict();

export default ContentUpsertWithWhereUniqueWithoutFirstCatalogUserInputSchema;
