import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ContentFindManyArgsSchema } from "../outputTypeSchemas/ContentFindManyArgsSchema"
import { UserArgsSchema } from "../outputTypeSchemas/UserArgsSchema"
import { DomainAliasFindManyArgsSchema } from "../outputTypeSchemas/DomainAliasFindManyArgsSchema"
import { DomainCountOutputTypeArgsSchema } from "../outputTypeSchemas/DomainCountOutputTypeArgsSchema"

export const DomainIncludeSchema: z.ZodType<Prisma.DomainInclude> = z.object({
  contents: z.union([z.boolean(),z.lazy(() => ContentFindManyArgsSchema)]).optional(),
  blocker: z.union([z.boolean(),z.lazy(() => UserArgsSchema)]).optional(),
  aliases: z.union([z.boolean(),z.lazy(() => DomainAliasFindManyArgsSchema)]).optional(),
  _count: z.union([z.boolean(),z.lazy(() => DomainCountOutputTypeArgsSchema)]).optional(),
}).strict();

export default DomainIncludeSchema;
