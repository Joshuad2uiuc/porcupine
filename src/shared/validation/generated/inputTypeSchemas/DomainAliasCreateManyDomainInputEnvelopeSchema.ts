import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainAliasCreateManyDomainInputSchema } from './DomainAliasCreateManyDomainInputSchema';

export const DomainAliasCreateManyDomainInputEnvelopeSchema: z.ZodType<Prisma.DomainAliasCreateManyDomainInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => DomainAliasCreateManyDomainInputSchema), z.lazy(() => DomainAliasCreateManyDomainInputSchema).array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict();

export default DomainAliasCreateManyDomainInputEnvelopeSchema;
