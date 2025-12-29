import type { Prisma } from '@prisma/client';

import { z } from 'zod';

export const ListCreateManyInputSchema: z.ZodType<Prisma.ListCreateManyInput> = z.object({
  id: z.string().optional(),
  userId: z.string(),
  name: z.string(),
  isPublic: z.boolean().optional(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  deletedAt: z.coerce.date().optional().nullable(),
}).strict();

export default ListCreateManyInputSchema;
