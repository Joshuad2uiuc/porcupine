import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ListItemCreateWithoutContentInputSchema } from './ListItemCreateWithoutContentInputSchema';
import { ListItemUncheckedCreateWithoutContentInputSchema } from './ListItemUncheckedCreateWithoutContentInputSchema';
import { ListItemCreateOrConnectWithoutContentInputSchema } from './ListItemCreateOrConnectWithoutContentInputSchema';
import { ListItemCreateManyContentInputEnvelopeSchema } from './ListItemCreateManyContentInputEnvelopeSchema';
import { ListItemWhereUniqueInputSchema } from './ListItemWhereUniqueInputSchema';

export const ListItemUncheckedCreateNestedManyWithoutContentInputSchema: z.ZodType<Prisma.ListItemUncheckedCreateNestedManyWithoutContentInput> = z.object({
  create: z.union([ z.lazy(() => ListItemCreateWithoutContentInputSchema), z.lazy(() => ListItemCreateWithoutContentInputSchema).array(), z.lazy(() => ListItemUncheckedCreateWithoutContentInputSchema), z.lazy(() => ListItemUncheckedCreateWithoutContentInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => ListItemCreateOrConnectWithoutContentInputSchema), z.lazy(() => ListItemCreateOrConnectWithoutContentInputSchema).array() ]).optional(),
  createMany: z.lazy(() => ListItemCreateManyContentInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => ListItemWhereUniqueInputSchema), z.lazy(() => ListItemWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export default ListItemUncheckedCreateNestedManyWithoutContentInputSchema;
