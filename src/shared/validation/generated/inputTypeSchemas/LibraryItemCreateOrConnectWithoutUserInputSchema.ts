import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { LibraryItemWhereUniqueInputSchema } from './LibraryItemWhereUniqueInputSchema';
import { LibraryItemCreateWithoutUserInputSchema } from './LibraryItemCreateWithoutUserInputSchema';
import { LibraryItemUncheckedCreateWithoutUserInputSchema } from './LibraryItemUncheckedCreateWithoutUserInputSchema';

export const LibraryItemCreateOrConnectWithoutUserInputSchema: z.ZodType<Prisma.LibraryItemCreateOrConnectWithoutUserInput> = z.object({
  where: z.lazy(() => LibraryItemWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => LibraryItemCreateWithoutUserInputSchema), z.lazy(() => LibraryItemUncheckedCreateWithoutUserInputSchema) ]),
}).strict();

export default LibraryItemCreateOrConnectWithoutUserInputSchema;
