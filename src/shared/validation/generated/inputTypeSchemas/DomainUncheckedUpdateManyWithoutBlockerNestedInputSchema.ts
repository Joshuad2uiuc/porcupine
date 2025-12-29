import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainCreateWithoutBlockerInputSchema } from './DomainCreateWithoutBlockerInputSchema';
import { DomainUncheckedCreateWithoutBlockerInputSchema } from './DomainUncheckedCreateWithoutBlockerInputSchema';
import { DomainCreateOrConnectWithoutBlockerInputSchema } from './DomainCreateOrConnectWithoutBlockerInputSchema';
import { DomainUpsertWithWhereUniqueWithoutBlockerInputSchema } from './DomainUpsertWithWhereUniqueWithoutBlockerInputSchema';
import { DomainCreateManyBlockerInputEnvelopeSchema } from './DomainCreateManyBlockerInputEnvelopeSchema';
import { DomainWhereUniqueInputSchema } from './DomainWhereUniqueInputSchema';
import { DomainUpdateWithWhereUniqueWithoutBlockerInputSchema } from './DomainUpdateWithWhereUniqueWithoutBlockerInputSchema';
import { DomainUpdateManyWithWhereWithoutBlockerInputSchema } from './DomainUpdateManyWithWhereWithoutBlockerInputSchema';
import { DomainScalarWhereInputSchema } from './DomainScalarWhereInputSchema';

export const DomainUncheckedUpdateManyWithoutBlockerNestedInputSchema: z.ZodType<Prisma.DomainUncheckedUpdateManyWithoutBlockerNestedInput> = z.object({
  create: z.union([ z.lazy(() => DomainCreateWithoutBlockerInputSchema), z.lazy(() => DomainCreateWithoutBlockerInputSchema).array(), z.lazy(() => DomainUncheckedCreateWithoutBlockerInputSchema), z.lazy(() => DomainUncheckedCreateWithoutBlockerInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => DomainCreateOrConnectWithoutBlockerInputSchema), z.lazy(() => DomainCreateOrConnectWithoutBlockerInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => DomainUpsertWithWhereUniqueWithoutBlockerInputSchema), z.lazy(() => DomainUpsertWithWhereUniqueWithoutBlockerInputSchema).array() ]).optional(),
  createMany: z.lazy(() => DomainCreateManyBlockerInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => DomainWhereUniqueInputSchema), z.lazy(() => DomainWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => DomainWhereUniqueInputSchema), z.lazy(() => DomainWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => DomainWhereUniqueInputSchema), z.lazy(() => DomainWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => DomainWhereUniqueInputSchema), z.lazy(() => DomainWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => DomainUpdateWithWhereUniqueWithoutBlockerInputSchema), z.lazy(() => DomainUpdateWithWhereUniqueWithoutBlockerInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => DomainUpdateManyWithWhereWithoutBlockerInputSchema), z.lazy(() => DomainUpdateManyWithWhereWithoutBlockerInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => DomainScalarWhereInputSchema), z.lazy(() => DomainScalarWhereInputSchema).array() ]).optional(),
}).strict();

export default DomainUncheckedUpdateManyWithoutBlockerNestedInputSchema;
