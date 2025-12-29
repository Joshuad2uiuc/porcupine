import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { ContentCountOutputTypeSelectSchema } from './ContentCountOutputTypeSelectSchema';

export const ContentCountOutputTypeArgsSchema: z.ZodType<Prisma.ContentCountOutputTypeDefaultArgs> = z.object({
  select: z.lazy(() => ContentCountOutputTypeSelectSchema).nullish(),
}).strict();

export default ContentCountOutputTypeSelectSchema;
