import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ListWhereUniqueInputSchema } from './ListWhereUniqueInputSchema';
import { ListCreateWithoutUserInputSchema } from './ListCreateWithoutUserInputSchema';
import { ListUncheckedCreateWithoutUserInputSchema } from './ListUncheckedCreateWithoutUserInputSchema';

export const ListCreateOrConnectWithoutUserInputSchema: z.ZodType<Prisma.ListCreateOrConnectWithoutUserInput> = z.object({
  where: z.lazy(() => ListWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => ListCreateWithoutUserInputSchema), z.lazy(() => ListUncheckedCreateWithoutUserInputSchema) ]),
}).strict();

export default ListCreateOrConnectWithoutUserInputSchema;
