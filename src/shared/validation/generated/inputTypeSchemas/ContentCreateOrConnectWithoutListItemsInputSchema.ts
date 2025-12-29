import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';
import { ContentCreateWithoutListItemsInputSchema } from './ContentCreateWithoutListItemsInputSchema';
import { ContentUncheckedCreateWithoutListItemsInputSchema } from './ContentUncheckedCreateWithoutListItemsInputSchema';

export const ContentCreateOrConnectWithoutListItemsInputSchema: z.ZodType<Prisma.ContentCreateOrConnectWithoutListItemsInput> = z.object({
  where: z.lazy(() => ContentWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => ContentCreateWithoutListItemsInputSchema), z.lazy(() => ContentUncheckedCreateWithoutListItemsInputSchema) ]),
}).strict();

export default ContentCreateOrConnectWithoutListItemsInputSchema;
