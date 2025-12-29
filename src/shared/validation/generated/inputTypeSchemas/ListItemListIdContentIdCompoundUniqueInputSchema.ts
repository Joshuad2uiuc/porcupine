import type { Prisma } from '@prisma/client';

import { z } from 'zod';

export const ListItemListIdContentIdCompoundUniqueInputSchema: z.ZodType<Prisma.ListItemListIdContentIdCompoundUniqueInput> = z.object({
  listId: z.string(),
  contentId: z.string(),
}).strict();

export default ListItemListIdContentIdCompoundUniqueInputSchema;
