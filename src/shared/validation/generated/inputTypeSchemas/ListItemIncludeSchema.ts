import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ContentArgsSchema } from "../outputTypeSchemas/ContentArgsSchema"
import { ListArgsSchema } from "../outputTypeSchemas/ListArgsSchema"

export const ListItemIncludeSchema: z.ZodType<Prisma.ListItemInclude> = z.object({
  content: z.union([z.boolean(),z.lazy(() => ContentArgsSchema)]).optional(),
  list: z.union([z.boolean(),z.lazy(() => ListArgsSchema)]).optional(),
}).strict();

export default ListItemIncludeSchema;
