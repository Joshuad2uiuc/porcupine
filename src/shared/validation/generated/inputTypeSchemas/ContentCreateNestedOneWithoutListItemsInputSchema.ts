import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentCreateWithoutListItemsInputSchema } from './ContentCreateWithoutListItemsInputSchema';
import { ContentUncheckedCreateWithoutListItemsInputSchema } from './ContentUncheckedCreateWithoutListItemsInputSchema';
import { ContentCreateOrConnectWithoutListItemsInputSchema } from './ContentCreateOrConnectWithoutListItemsInputSchema';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';

export const ContentCreateNestedOneWithoutListItemsInputSchema: z.ZodType<Prisma.ContentCreateNestedOneWithoutListItemsInput> = z.object({
  create: z.union([ z.lazy(() => ContentCreateWithoutListItemsInputSchema), z.lazy(() => ContentUncheckedCreateWithoutListItemsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => ContentCreateOrConnectWithoutListItemsInputSchema).optional(),
  connect: z.lazy(() => ContentWhereUniqueInputSchema).optional(),
}).strict();

export default ContentCreateNestedOneWithoutListItemsInputSchema;
