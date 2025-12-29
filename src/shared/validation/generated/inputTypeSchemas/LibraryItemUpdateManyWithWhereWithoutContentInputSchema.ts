import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { LibraryItemScalarWhereInputSchema } from './LibraryItemScalarWhereInputSchema';
import { LibraryItemUpdateManyMutationInputSchema } from './LibraryItemUpdateManyMutationInputSchema';
import { LibraryItemUncheckedUpdateManyWithoutContentInputSchema } from './LibraryItemUncheckedUpdateManyWithoutContentInputSchema';

export const LibraryItemUpdateManyWithWhereWithoutContentInputSchema: z.ZodType<Prisma.LibraryItemUpdateManyWithWhereWithoutContentInput> = z.object({
  where: z.lazy(() => LibraryItemScalarWhereInputSchema),
  data: z.union([ z.lazy(() => LibraryItemUpdateManyMutationInputSchema), z.lazy(() => LibraryItemUncheckedUpdateManyWithoutContentInputSchema) ]),
}).strict();

export default LibraryItemUpdateManyWithWhereWithoutContentInputSchema;
