import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { FollowCreateManyInputSchema } from '../inputTypeSchemas/FollowCreateManyInputSchema'

export const FollowCreateManyArgsSchema: z.ZodType<Prisma.FollowCreateManyArgs> = z.object({
  data: z.union([ FollowCreateManyInputSchema, FollowCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict();

export default FollowCreateManyArgsSchema;
