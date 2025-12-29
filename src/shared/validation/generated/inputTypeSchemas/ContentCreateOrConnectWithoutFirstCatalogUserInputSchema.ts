import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';
import { ContentCreateWithoutFirstCatalogUserInputSchema } from './ContentCreateWithoutFirstCatalogUserInputSchema';
import { ContentUncheckedCreateWithoutFirstCatalogUserInputSchema } from './ContentUncheckedCreateWithoutFirstCatalogUserInputSchema';

export const ContentCreateOrConnectWithoutFirstCatalogUserInputSchema: z.ZodType<Prisma.ContentCreateOrConnectWithoutFirstCatalogUserInput> = z.object({
  where: z.lazy(() => ContentWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => ContentCreateWithoutFirstCatalogUserInputSchema), z.lazy(() => ContentUncheckedCreateWithoutFirstCatalogUserInputSchema) ]),
}).strict();

export default ContentCreateOrConnectWithoutFirstCatalogUserInputSchema;
