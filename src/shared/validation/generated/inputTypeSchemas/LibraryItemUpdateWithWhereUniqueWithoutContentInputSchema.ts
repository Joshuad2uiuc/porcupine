import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { LibraryItemWhereUniqueInputSchema } from './LibraryItemWhereUniqueInputSchema';
import { LibraryItemUpdateWithoutContentInputSchema } from './LibraryItemUpdateWithoutContentInputSchema';
import { LibraryItemUncheckedUpdateWithoutContentInputSchema } from './LibraryItemUncheckedUpdateWithoutContentInputSchema';

export const LibraryItemUpdateWithWhereUniqueWithoutContentInputSchema: z.ZodType<Prisma.LibraryItemUpdateWithWhereUniqueWithoutContentInput> = z.object({
  where: z.lazy(() => LibraryItemWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => LibraryItemUpdateWithoutContentInputSchema), z.lazy(() => LibraryItemUncheckedUpdateWithoutContentInputSchema) ]),
}).strict();

export default LibraryItemUpdateWithWhereUniqueWithoutContentInputSchema;
