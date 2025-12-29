import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ContentArgsSchema } from "../outputTypeSchemas/ContentArgsSchema"
import { ListArgsSchema } from "../outputTypeSchemas/ListArgsSchema"

export const ListItemSelectSchema: z.ZodType<Prisma.ListItemSelect> = z.object({
  id: z.boolean().optional(),
  listId: z.boolean().optional(),
  contentId: z.boolean().optional(),
  position: z.boolean().optional(),
  addedAt: z.boolean().optional(),
  content: z.union([z.boolean(),z.lazy(() => ContentArgsSchema)]).optional(),
  list: z.union([z.boolean(),z.lazy(() => ListArgsSchema)]).optional(),
}).strict()

export default ListItemSelectSchema;
