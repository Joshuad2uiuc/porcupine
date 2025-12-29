import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentCreateWithoutUserStatusesInputSchema } from './ContentCreateWithoutUserStatusesInputSchema';
import { ContentUncheckedCreateWithoutUserStatusesInputSchema } from './ContentUncheckedCreateWithoutUserStatusesInputSchema';
import { ContentCreateOrConnectWithoutUserStatusesInputSchema } from './ContentCreateOrConnectWithoutUserStatusesInputSchema';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';

export const ContentCreateNestedOneWithoutUserStatusesInputSchema: z.ZodType<Prisma.ContentCreateNestedOneWithoutUserStatusesInput> = z.object({
  create: z.union([ z.lazy(() => ContentCreateWithoutUserStatusesInputSchema), z.lazy(() => ContentUncheckedCreateWithoutUserStatusesInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => ContentCreateOrConnectWithoutUserStatusesInputSchema).optional(),
  connect: z.lazy(() => ContentWhereUniqueInputSchema).optional(),
}).strict();

export default ContentCreateNestedOneWithoutUserStatusesInputSchema;
