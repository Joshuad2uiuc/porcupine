import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { PostCreateManyContentInputSchema } from './PostCreateManyContentInputSchema';

export const PostCreateManyContentInputEnvelopeSchema: z.ZodType<Prisma.PostCreateManyContentInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => PostCreateManyContentInputSchema), z.lazy(() => PostCreateManyContentInputSchema).array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict();

export default PostCreateManyContentInputEnvelopeSchema;
