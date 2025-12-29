import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ContentFindManyArgsSchema } from "../outputTypeSchemas/ContentFindManyArgsSchema"
import { UserArgsSchema } from "../outputTypeSchemas/UserArgsSchema"
import { DomainAliasFindManyArgsSchema } from "../outputTypeSchemas/DomainAliasFindManyArgsSchema"
import { DomainCountOutputTypeArgsSchema } from "../outputTypeSchemas/DomainCountOutputTypeArgsSchema"

export const DomainSelectSchema: z.ZodType<Prisma.DomainSelect> = z.object({
  id: z.boolean().optional(),
  name: z.boolean().optional(),
  createdAt: z.boolean().optional(),
  updatedAt: z.boolean().optional(),
  type: z.boolean().optional(),
  status: z.boolean().optional(),
  isBlocked: z.boolean().optional(),
  blockedAt: z.boolean().optional(),
  blockedBy: z.boolean().optional(),
  blockReason: z.boolean().optional(),
  contents: z.union([z.boolean(),z.lazy(() => ContentFindManyArgsSchema)]).optional(),
  blocker: z.union([z.boolean(),z.lazy(() => UserArgsSchema)]).optional(),
  aliases: z.union([z.boolean(),z.lazy(() => DomainAliasFindManyArgsSchema)]).optional(),
  _count: z.union([z.boolean(),z.lazy(() => DomainCountOutputTypeArgsSchema)]).optional(),
}).strict()

export default DomainSelectSchema;
