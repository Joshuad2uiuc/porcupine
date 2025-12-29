import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentCreateWithoutUserStatusesInputSchema } from './ContentCreateWithoutUserStatusesInputSchema';
import { ContentUncheckedCreateWithoutUserStatusesInputSchema } from './ContentUncheckedCreateWithoutUserStatusesInputSchema';
import { ContentCreateOrConnectWithoutUserStatusesInputSchema } from './ContentCreateOrConnectWithoutUserStatusesInputSchema';
import { ContentUpsertWithoutUserStatusesInputSchema } from './ContentUpsertWithoutUserStatusesInputSchema';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';
import { ContentUpdateToOneWithWhereWithoutUserStatusesInputSchema } from './ContentUpdateToOneWithWhereWithoutUserStatusesInputSchema';
import { ContentUpdateWithoutUserStatusesInputSchema } from './ContentUpdateWithoutUserStatusesInputSchema';
import { ContentUncheckedUpdateWithoutUserStatusesInputSchema } from './ContentUncheckedUpdateWithoutUserStatusesInputSchema';

export const ContentUpdateOneRequiredWithoutUserStatusesNestedInputSchema: z.ZodType<Prisma.ContentUpdateOneRequiredWithoutUserStatusesNestedInput> = z.object({
  create: z.union([ z.lazy(() => ContentCreateWithoutUserStatusesInputSchema), z.lazy(() => ContentUncheckedCreateWithoutUserStatusesInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => ContentCreateOrConnectWithoutUserStatusesInputSchema).optional(),
  upsert: z.lazy(() => ContentUpsertWithoutUserStatusesInputSchema).optional(),
  connect: z.lazy(() => ContentWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => ContentUpdateToOneWithWhereWithoutUserStatusesInputSchema), z.lazy(() => ContentUpdateWithoutUserStatusesInputSchema), z.lazy(() => ContentUncheckedUpdateWithoutUserStatusesInputSchema) ]).optional(),
}).strict();

export default ContentUpdateOneRequiredWithoutUserStatusesNestedInputSchema;
