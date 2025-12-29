import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { LibraryItemCreateWithoutUserInputSchema } from './LibraryItemCreateWithoutUserInputSchema';
import { LibraryItemUncheckedCreateWithoutUserInputSchema } from './LibraryItemUncheckedCreateWithoutUserInputSchema';
import { LibraryItemCreateOrConnectWithoutUserInputSchema } from './LibraryItemCreateOrConnectWithoutUserInputSchema';
import { LibraryItemCreateManyUserInputEnvelopeSchema } from './LibraryItemCreateManyUserInputEnvelopeSchema';
import { LibraryItemWhereUniqueInputSchema } from './LibraryItemWhereUniqueInputSchema';

export const LibraryItemUncheckedCreateNestedManyWithoutUserInputSchema: z.ZodType<Prisma.LibraryItemUncheckedCreateNestedManyWithoutUserInput> = z.object({
  create: z.union([ z.lazy(() => LibraryItemCreateWithoutUserInputSchema), z.lazy(() => LibraryItemCreateWithoutUserInputSchema).array(), z.lazy(() => LibraryItemUncheckedCreateWithoutUserInputSchema), z.lazy(() => LibraryItemUncheckedCreateWithoutUserInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => LibraryItemCreateOrConnectWithoutUserInputSchema), z.lazy(() => LibraryItemCreateOrConnectWithoutUserInputSchema).array() ]).optional(),
  createMany: z.lazy(() => LibraryItemCreateManyUserInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => LibraryItemWhereUniqueInputSchema), z.lazy(() => LibraryItemWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export default LibraryItemUncheckedCreateNestedManyWithoutUserInputSchema;
