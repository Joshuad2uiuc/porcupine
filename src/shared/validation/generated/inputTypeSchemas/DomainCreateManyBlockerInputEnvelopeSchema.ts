import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainCreateManyBlockerInputSchema } from './DomainCreateManyBlockerInputSchema';

export const DomainCreateManyBlockerInputEnvelopeSchema: z.ZodType<Prisma.DomainCreateManyBlockerInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => DomainCreateManyBlockerInputSchema), z.lazy(() => DomainCreateManyBlockerInputSchema).array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict();

export default DomainCreateManyBlockerInputEnvelopeSchema;
