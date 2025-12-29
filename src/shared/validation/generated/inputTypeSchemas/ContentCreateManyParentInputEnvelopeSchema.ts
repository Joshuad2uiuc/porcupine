import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentCreateManyParentInputSchema } from './ContentCreateManyParentInputSchema';

export const ContentCreateManyParentInputEnvelopeSchema: z.ZodType<Prisma.ContentCreateManyParentInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => ContentCreateManyParentInputSchema), z.lazy(() => ContentCreateManyParentInputSchema).array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict();

export default ContentCreateManyParentInputEnvelopeSchema;
