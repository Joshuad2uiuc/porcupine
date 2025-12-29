import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentCreateManyFirstCatalogUserInputSchema } from './ContentCreateManyFirstCatalogUserInputSchema';

export const ContentCreateManyFirstCatalogUserInputEnvelopeSchema: z.ZodType<Prisma.ContentCreateManyFirstCatalogUserInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => ContentCreateManyFirstCatalogUserInputSchema), z.lazy(() => ContentCreateManyFirstCatalogUserInputSchema).array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict();

export default ContentCreateManyFirstCatalogUserInputEnvelopeSchema;
