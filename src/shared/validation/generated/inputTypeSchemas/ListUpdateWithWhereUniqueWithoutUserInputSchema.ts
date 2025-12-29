import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ListWhereUniqueInputSchema } from './ListWhereUniqueInputSchema';
import { ListUpdateWithoutUserInputSchema } from './ListUpdateWithoutUserInputSchema';
import { ListUncheckedUpdateWithoutUserInputSchema } from './ListUncheckedUpdateWithoutUserInputSchema';

export const ListUpdateWithWhereUniqueWithoutUserInputSchema: z.ZodType<Prisma.ListUpdateWithWhereUniqueWithoutUserInput> = z.object({
  where: z.lazy(() => ListWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => ListUpdateWithoutUserInputSchema), z.lazy(() => ListUncheckedUpdateWithoutUserInputSchema) ]),
}).strict();

export default ListUpdateWithWhereUniqueWithoutUserInputSchema;
