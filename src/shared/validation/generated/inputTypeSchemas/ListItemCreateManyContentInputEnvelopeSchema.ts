import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ListItemCreateManyContentInputSchema } from './ListItemCreateManyContentInputSchema';

export const ListItemCreateManyContentInputEnvelopeSchema: z.ZodType<Prisma.ListItemCreateManyContentInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => ListItemCreateManyContentInputSchema), z.lazy(() => ListItemCreateManyContentInputSchema).array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict();

export default ListItemCreateManyContentInputEnvelopeSchema;
