import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { UserContentStatusCreateManyInputSchema } from '../inputTypeSchemas/UserContentStatusCreateManyInputSchema'

export const UserContentStatusCreateManyAndReturnArgsSchema: z.ZodType<Prisma.UserContentStatusCreateManyAndReturnArgs> = z.object({
  data: z.union([ UserContentStatusCreateManyInputSchema, UserContentStatusCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict();

export default UserContentStatusCreateManyAndReturnArgsSchema;
