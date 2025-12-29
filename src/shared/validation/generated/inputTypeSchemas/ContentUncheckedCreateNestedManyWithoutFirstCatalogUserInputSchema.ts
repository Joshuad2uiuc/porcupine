import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentCreateWithoutFirstCatalogUserInputSchema } from './ContentCreateWithoutFirstCatalogUserInputSchema';
import { ContentUncheckedCreateWithoutFirstCatalogUserInputSchema } from './ContentUncheckedCreateWithoutFirstCatalogUserInputSchema';
import { ContentCreateOrConnectWithoutFirstCatalogUserInputSchema } from './ContentCreateOrConnectWithoutFirstCatalogUserInputSchema';
import { ContentCreateManyFirstCatalogUserInputEnvelopeSchema } from './ContentCreateManyFirstCatalogUserInputEnvelopeSchema';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';

export const ContentUncheckedCreateNestedManyWithoutFirstCatalogUserInputSchema: z.ZodType<Prisma.ContentUncheckedCreateNestedManyWithoutFirstCatalogUserInput> = z.object({
  create: z.union([ z.lazy(() => ContentCreateWithoutFirstCatalogUserInputSchema), z.lazy(() => ContentCreateWithoutFirstCatalogUserInputSchema).array(), z.lazy(() => ContentUncheckedCreateWithoutFirstCatalogUserInputSchema), z.lazy(() => ContentUncheckedCreateWithoutFirstCatalogUserInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => ContentCreateOrConnectWithoutFirstCatalogUserInputSchema), z.lazy(() => ContentCreateOrConnectWithoutFirstCatalogUserInputSchema).array() ]).optional(),
  createMany: z.lazy(() => ContentCreateManyFirstCatalogUserInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => ContentWhereUniqueInputSchema), z.lazy(() => ContentWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export default ContentUncheckedCreateNestedManyWithoutFirstCatalogUserInputSchema;
