import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { LibraryItemWhereUniqueInputSchema } from './LibraryItemWhereUniqueInputSchema';
import { LibraryItemUpdateWithoutContentInputSchema } from './LibraryItemUpdateWithoutContentInputSchema';
import { LibraryItemUncheckedUpdateWithoutContentInputSchema } from './LibraryItemUncheckedUpdateWithoutContentInputSchema';
import { LibraryItemCreateWithoutContentInputSchema } from './LibraryItemCreateWithoutContentInputSchema';
import { LibraryItemUncheckedCreateWithoutContentInputSchema } from './LibraryItemUncheckedCreateWithoutContentInputSchema';

export const LibraryItemUpsertWithWhereUniqueWithoutContentInputSchema: z.ZodType<Prisma.LibraryItemUpsertWithWhereUniqueWithoutContentInput> = z.object({
  where: z.lazy(() => LibraryItemWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => LibraryItemUpdateWithoutContentInputSchema), z.lazy(() => LibraryItemUncheckedUpdateWithoutContentInputSchema) ]),
  create: z.union([ z.lazy(() => LibraryItemCreateWithoutContentInputSchema), z.lazy(() => LibraryItemUncheckedCreateWithoutContentInputSchema) ]),
}).strict();

export default LibraryItemUpsertWithWhereUniqueWithoutContentInputSchema;
