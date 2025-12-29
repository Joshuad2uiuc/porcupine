import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';
import { ContentCreateWithoutUserStatusesInputSchema } from './ContentCreateWithoutUserStatusesInputSchema';
import { ContentUncheckedCreateWithoutUserStatusesInputSchema } from './ContentUncheckedCreateWithoutUserStatusesInputSchema';

export const ContentCreateOrConnectWithoutUserStatusesInputSchema: z.ZodType<Prisma.ContentCreateOrConnectWithoutUserStatusesInput> = z.object({
  where: z.lazy(() => ContentWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => ContentCreateWithoutUserStatusesInputSchema), z.lazy(() => ContentUncheckedCreateWithoutUserStatusesInputSchema) ]),
}).strict();

export default ContentCreateOrConnectWithoutUserStatusesInputSchema;
