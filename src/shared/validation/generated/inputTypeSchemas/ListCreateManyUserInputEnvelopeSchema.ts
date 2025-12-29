import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ListCreateManyUserInputSchema } from './ListCreateManyUserInputSchema';

export const ListCreateManyUserInputEnvelopeSchema: z.ZodType<Prisma.ListCreateManyUserInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => ListCreateManyUserInputSchema), z.lazy(() => ListCreateManyUserInputSchema).array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict();

export default ListCreateManyUserInputEnvelopeSchema;
