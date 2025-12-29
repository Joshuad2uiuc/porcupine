import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { LibraryItemWhereUniqueInputSchema } from './LibraryItemWhereUniqueInputSchema';
import { LibraryItemCreateWithoutContentInputSchema } from './LibraryItemCreateWithoutContentInputSchema';
import { LibraryItemUncheckedCreateWithoutContentInputSchema } from './LibraryItemUncheckedCreateWithoutContentInputSchema';

export const LibraryItemCreateOrConnectWithoutContentInputSchema: z.ZodType<Prisma.LibraryItemCreateOrConnectWithoutContentInput> = z.object({
  where: z.lazy(() => LibraryItemWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => LibraryItemCreateWithoutContentInputSchema), z.lazy(() => LibraryItemUncheckedCreateWithoutContentInputSchema) ]),
}).strict();

export default LibraryItemCreateOrConnectWithoutContentInputSchema;
