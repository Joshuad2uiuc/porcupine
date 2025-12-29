import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { LibraryItemCreateManyContentInputSchema } from './LibraryItemCreateManyContentInputSchema';

export const LibraryItemCreateManyContentInputEnvelopeSchema: z.ZodType<Prisma.LibraryItemCreateManyContentInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => LibraryItemCreateManyContentInputSchema), z.lazy(() => LibraryItemCreateManyContentInputSchema).array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict();

export default LibraryItemCreateManyContentInputEnvelopeSchema;
