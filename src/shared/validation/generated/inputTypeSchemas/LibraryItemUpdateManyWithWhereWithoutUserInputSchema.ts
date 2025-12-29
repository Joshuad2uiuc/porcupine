import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { LibraryItemScalarWhereInputSchema } from './LibraryItemScalarWhereInputSchema';
import { LibraryItemUpdateManyMutationInputSchema } from './LibraryItemUpdateManyMutationInputSchema';
import { LibraryItemUncheckedUpdateManyWithoutUserInputSchema } from './LibraryItemUncheckedUpdateManyWithoutUserInputSchema';

export const LibraryItemUpdateManyWithWhereWithoutUserInputSchema: z.ZodType<Prisma.LibraryItemUpdateManyWithWhereWithoutUserInput> = z.object({
  where: z.lazy(() => LibraryItemScalarWhereInputSchema),
  data: z.union([ z.lazy(() => LibraryItemUpdateManyMutationInputSchema), z.lazy(() => LibraryItemUncheckedUpdateManyWithoutUserInputSchema) ]),
}).strict();

export default LibraryItemUpdateManyWithWhereWithoutUserInputSchema;
