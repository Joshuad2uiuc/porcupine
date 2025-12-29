import { z } from 'zod';
import type { Prisma } from '@prisma/client';

export const ContentCountOutputTypeSelectSchema: z.ZodType<Prisma.ContentCountOutputTypeSelect> = z.object({
  children: z.boolean().optional(),
  libraryItems: z.boolean().optional(),
  listItems: z.boolean().optional(),
  posts: z.boolean().optional(),
  queueItems: z.boolean().optional(),
  userStatuses: z.boolean().optional(),
}).strict();

export default ContentCountOutputTypeSelectSchema;
