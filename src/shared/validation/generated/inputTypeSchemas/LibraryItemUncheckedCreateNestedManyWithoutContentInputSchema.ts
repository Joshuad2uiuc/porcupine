import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { LibraryItemCreateWithoutContentInputSchema } from './LibraryItemCreateWithoutContentInputSchema';
import { LibraryItemUncheckedCreateWithoutContentInputSchema } from './LibraryItemUncheckedCreateWithoutContentInputSchema';
import { LibraryItemCreateOrConnectWithoutContentInputSchema } from './LibraryItemCreateOrConnectWithoutContentInputSchema';
import { LibraryItemCreateManyContentInputEnvelopeSchema } from './LibraryItemCreateManyContentInputEnvelopeSchema';
import { LibraryItemWhereUniqueInputSchema } from './LibraryItemWhereUniqueInputSchema';

export const LibraryItemUncheckedCreateNestedManyWithoutContentInputSchema: z.ZodType<Prisma.LibraryItemUncheckedCreateNestedManyWithoutContentInput> = z.object({
  create: z.union([ z.lazy(() => LibraryItemCreateWithoutContentInputSchema), z.lazy(() => LibraryItemCreateWithoutContentInputSchema).array(), z.lazy(() => LibraryItemUncheckedCreateWithoutContentInputSchema), z.lazy(() => LibraryItemUncheckedCreateWithoutContentInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => LibraryItemCreateOrConnectWithoutContentInputSchema), z.lazy(() => LibraryItemCreateOrConnectWithoutContentInputSchema).array() ]).optional(),
  createMany: z.lazy(() => LibraryItemCreateManyContentInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => LibraryItemWhereUniqueInputSchema), z.lazy(() => LibraryItemWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export default LibraryItemUncheckedCreateNestedManyWithoutContentInputSchema;
