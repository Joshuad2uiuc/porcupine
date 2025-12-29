import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { LibraryItemCreateManyUserInputSchema } from './LibraryItemCreateManyUserInputSchema';

export const LibraryItemCreateManyUserInputEnvelopeSchema: z.ZodType<Prisma.LibraryItemCreateManyUserInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => LibraryItemCreateManyUserInputSchema), z.lazy(() => LibraryItemCreateManyUserInputSchema).array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict();

export default LibraryItemCreateManyUserInputEnvelopeSchema;
