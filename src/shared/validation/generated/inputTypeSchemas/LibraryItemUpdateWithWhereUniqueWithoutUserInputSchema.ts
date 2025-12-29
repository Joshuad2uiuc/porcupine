import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { LibraryItemWhereUniqueInputSchema } from './LibraryItemWhereUniqueInputSchema';
import { LibraryItemUpdateWithoutUserInputSchema } from './LibraryItemUpdateWithoutUserInputSchema';
import { LibraryItemUncheckedUpdateWithoutUserInputSchema } from './LibraryItemUncheckedUpdateWithoutUserInputSchema';

export const LibraryItemUpdateWithWhereUniqueWithoutUserInputSchema: z.ZodType<Prisma.LibraryItemUpdateWithWhereUniqueWithoutUserInput> = z.object({
  where: z.lazy(() => LibraryItemWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => LibraryItemUpdateWithoutUserInputSchema), z.lazy(() => LibraryItemUncheckedUpdateWithoutUserInputSchema) ]),
}).strict();

export default LibraryItemUpdateWithWhereUniqueWithoutUserInputSchema;
