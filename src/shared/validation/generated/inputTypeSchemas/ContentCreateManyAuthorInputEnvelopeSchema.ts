import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentCreateManyAuthorInputSchema } from './ContentCreateManyAuthorInputSchema';

export const ContentCreateManyAuthorInputEnvelopeSchema: z.ZodType<Prisma.ContentCreateManyAuthorInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => ContentCreateManyAuthorInputSchema), z.lazy(() => ContentCreateManyAuthorInputSchema).array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict();

export default ContentCreateManyAuthorInputEnvelopeSchema;
