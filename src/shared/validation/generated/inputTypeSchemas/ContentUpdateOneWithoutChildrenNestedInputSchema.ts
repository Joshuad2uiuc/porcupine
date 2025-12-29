import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentCreateWithoutChildrenInputSchema } from './ContentCreateWithoutChildrenInputSchema';
import { ContentUncheckedCreateWithoutChildrenInputSchema } from './ContentUncheckedCreateWithoutChildrenInputSchema';
import { ContentCreateOrConnectWithoutChildrenInputSchema } from './ContentCreateOrConnectWithoutChildrenInputSchema';
import { ContentUpsertWithoutChildrenInputSchema } from './ContentUpsertWithoutChildrenInputSchema';
import { ContentWhereInputSchema } from './ContentWhereInputSchema';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';
import { ContentUpdateToOneWithWhereWithoutChildrenInputSchema } from './ContentUpdateToOneWithWhereWithoutChildrenInputSchema';
import { ContentUpdateWithoutChildrenInputSchema } from './ContentUpdateWithoutChildrenInputSchema';
import { ContentUncheckedUpdateWithoutChildrenInputSchema } from './ContentUncheckedUpdateWithoutChildrenInputSchema';

export const ContentUpdateOneWithoutChildrenNestedInputSchema: z.ZodType<Prisma.ContentUpdateOneWithoutChildrenNestedInput> = z.object({
  create: z.union([ z.lazy(() => ContentCreateWithoutChildrenInputSchema), z.lazy(() => ContentUncheckedCreateWithoutChildrenInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => ContentCreateOrConnectWithoutChildrenInputSchema).optional(),
  upsert: z.lazy(() => ContentUpsertWithoutChildrenInputSchema).optional(),
  disconnect: z.union([ z.boolean(),z.lazy(() => ContentWhereInputSchema) ]).optional(),
  delete: z.union([ z.boolean(),z.lazy(() => ContentWhereInputSchema) ]).optional(),
  connect: z.lazy(() => ContentWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => ContentUpdateToOneWithWhereWithoutChildrenInputSchema), z.lazy(() => ContentUpdateWithoutChildrenInputSchema), z.lazy(() => ContentUncheckedUpdateWithoutChildrenInputSchema) ]).optional(),
}).strict();

export default ContentUpdateOneWithoutChildrenNestedInputSchema;
