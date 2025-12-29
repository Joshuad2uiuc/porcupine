import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ListWhereUniqueInputSchema } from './ListWhereUniqueInputSchema';
import { ListUpdateWithoutUserInputSchema } from './ListUpdateWithoutUserInputSchema';
import { ListUncheckedUpdateWithoutUserInputSchema } from './ListUncheckedUpdateWithoutUserInputSchema';
import { ListCreateWithoutUserInputSchema } from './ListCreateWithoutUserInputSchema';
import { ListUncheckedCreateWithoutUserInputSchema } from './ListUncheckedCreateWithoutUserInputSchema';

export const ListUpsertWithWhereUniqueWithoutUserInputSchema: z.ZodType<Prisma.ListUpsertWithWhereUniqueWithoutUserInput> = z.object({
  where: z.lazy(() => ListWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => ListUpdateWithoutUserInputSchema), z.lazy(() => ListUncheckedUpdateWithoutUserInputSchema) ]),
  create: z.union([ z.lazy(() => ListCreateWithoutUserInputSchema), z.lazy(() => ListUncheckedCreateWithoutUserInputSchema) ]),
}).strict();

export default ListUpsertWithWhereUniqueWithoutUserInputSchema;
