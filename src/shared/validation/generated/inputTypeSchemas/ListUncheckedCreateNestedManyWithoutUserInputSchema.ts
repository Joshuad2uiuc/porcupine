import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ListCreateWithoutUserInputSchema } from './ListCreateWithoutUserInputSchema';
import { ListUncheckedCreateWithoutUserInputSchema } from './ListUncheckedCreateWithoutUserInputSchema';
import { ListCreateOrConnectWithoutUserInputSchema } from './ListCreateOrConnectWithoutUserInputSchema';
import { ListCreateManyUserInputEnvelopeSchema } from './ListCreateManyUserInputEnvelopeSchema';
import { ListWhereUniqueInputSchema } from './ListWhereUniqueInputSchema';

export const ListUncheckedCreateNestedManyWithoutUserInputSchema: z.ZodType<Prisma.ListUncheckedCreateNestedManyWithoutUserInput> = z.object({
  create: z.union([ z.lazy(() => ListCreateWithoutUserInputSchema), z.lazy(() => ListCreateWithoutUserInputSchema).array(), z.lazy(() => ListUncheckedCreateWithoutUserInputSchema), z.lazy(() => ListUncheckedCreateWithoutUserInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => ListCreateOrConnectWithoutUserInputSchema), z.lazy(() => ListCreateOrConnectWithoutUserInputSchema).array() ]).optional(),
  createMany: z.lazy(() => ListCreateManyUserInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => ListWhereUniqueInputSchema), z.lazy(() => ListWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export default ListUncheckedCreateNestedManyWithoutUserInputSchema;
