import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ListScalarWhereInputSchema } from './ListScalarWhereInputSchema';
import { ListUpdateManyMutationInputSchema } from './ListUpdateManyMutationInputSchema';
import { ListUncheckedUpdateManyWithoutUserInputSchema } from './ListUncheckedUpdateManyWithoutUserInputSchema';

export const ListUpdateManyWithWhereWithoutUserInputSchema: z.ZodType<Prisma.ListUpdateManyWithWhereWithoutUserInput> = z.object({
  where: z.lazy(() => ListScalarWhereInputSchema),
  data: z.union([ z.lazy(() => ListUpdateManyMutationInputSchema), z.lazy(() => ListUncheckedUpdateManyWithoutUserInputSchema) ]),
}).strict();

export default ListUpdateManyWithWhereWithoutUserInputSchema;
