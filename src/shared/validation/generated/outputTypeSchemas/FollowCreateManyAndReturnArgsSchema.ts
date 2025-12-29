import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { FollowCreateManyInputSchema } from '../inputTypeSchemas/FollowCreateManyInputSchema'

export const FollowCreateManyAndReturnArgsSchema: z.ZodType<Prisma.FollowCreateManyAndReturnArgs> = z.object({
  data: z.union([ FollowCreateManyInputSchema, FollowCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict();

export default FollowCreateManyAndReturnArgsSchema;
