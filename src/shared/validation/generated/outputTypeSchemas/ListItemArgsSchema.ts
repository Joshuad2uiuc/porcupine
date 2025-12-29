import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ListItemSelectSchema } from '../inputTypeSchemas/ListItemSelectSchema';
import { ListItemIncludeSchema } from '../inputTypeSchemas/ListItemIncludeSchema';

export const ListItemArgsSchema: z.ZodType<Prisma.ListItemDefaultArgs> = z.object({
  select: z.lazy(() => ListItemSelectSchema).optional(),
  include: z.lazy(() => ListItemIncludeSchema).optional(),
}).strict();

export default ListItemArgsSchema;
