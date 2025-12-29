import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentCreateWithoutChildrenInputSchema } from './ContentCreateWithoutChildrenInputSchema';
import { ContentUncheckedCreateWithoutChildrenInputSchema } from './ContentUncheckedCreateWithoutChildrenInputSchema';
import { ContentCreateOrConnectWithoutChildrenInputSchema } from './ContentCreateOrConnectWithoutChildrenInputSchema';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';

export const ContentCreateNestedOneWithoutChildrenInputSchema: z.ZodType<Prisma.ContentCreateNestedOneWithoutChildrenInput> = z.object({
  create: z.union([ z.lazy(() => ContentCreateWithoutChildrenInputSchema), z.lazy(() => ContentUncheckedCreateWithoutChildrenInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => ContentCreateOrConnectWithoutChildrenInputSchema).optional(),
  connect: z.lazy(() => ContentWhereUniqueInputSchema).optional(),
}).strict();

export default ContentCreateNestedOneWithoutChildrenInputSchema;
