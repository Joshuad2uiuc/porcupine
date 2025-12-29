import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentCreateManyDomainInputSchema } from './ContentCreateManyDomainInputSchema';

export const ContentCreateManyDomainInputEnvelopeSchema: z.ZodType<Prisma.ContentCreateManyDomainInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => ContentCreateManyDomainInputSchema), z.lazy(() => ContentCreateManyDomainInputSchema).array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict();

export default ContentCreateManyDomainInputEnvelopeSchema;
