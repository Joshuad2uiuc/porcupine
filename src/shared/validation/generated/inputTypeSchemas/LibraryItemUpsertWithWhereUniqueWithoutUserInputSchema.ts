import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { LibraryItemWhereUniqueInputSchema } from './LibraryItemWhereUniqueInputSchema';
import { LibraryItemUpdateWithoutUserInputSchema } from './LibraryItemUpdateWithoutUserInputSchema';
import { LibraryItemUncheckedUpdateWithoutUserInputSchema } from './LibraryItemUncheckedUpdateWithoutUserInputSchema';
import { LibraryItemCreateWithoutUserInputSchema } from './LibraryItemCreateWithoutUserInputSchema';
import { LibraryItemUncheckedCreateWithoutUserInputSchema } from './LibraryItemUncheckedCreateWithoutUserInputSchema';

export const LibraryItemUpsertWithWhereUniqueWithoutUserInputSchema: z.ZodType<Prisma.LibraryItemUpsertWithWhereUniqueWithoutUserInput> = z.object({
  where: z.lazy(() => LibraryItemWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => LibraryItemUpdateWithoutUserInputSchema), z.lazy(() => LibraryItemUncheckedUpdateWithoutUserInputSchema) ]),
  create: z.union([ z.lazy(() => LibraryItemCreateWithoutUserInputSchema), z.lazy(() => LibraryItemUncheckedCreateWithoutUserInputSchema) ]),
}).strict();

export default LibraryItemUpsertWithWhereUniqueWithoutUserInputSchema;
