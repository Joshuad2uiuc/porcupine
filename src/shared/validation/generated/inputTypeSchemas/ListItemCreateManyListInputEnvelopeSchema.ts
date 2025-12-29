import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ListItemCreateManyListInputSchema } from './ListItemCreateManyListInputSchema';

export const ListItemCreateManyListInputEnvelopeSchema: z.ZodType<Prisma.ListItemCreateManyListInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => ListItemCreateManyListInputSchema), z.lazy(() => ListItemCreateManyListInputSchema).array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict();

export default ListItemCreateManyListInputEnvelopeSchema;
