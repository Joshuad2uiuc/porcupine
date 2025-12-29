import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainCreateWithoutBlockerInputSchema } from './DomainCreateWithoutBlockerInputSchema';
import { DomainUncheckedCreateWithoutBlockerInputSchema } from './DomainUncheckedCreateWithoutBlockerInputSchema';
import { DomainCreateOrConnectWithoutBlockerInputSchema } from './DomainCreateOrConnectWithoutBlockerInputSchema';
import { DomainCreateManyBlockerInputEnvelopeSchema } from './DomainCreateManyBlockerInputEnvelopeSchema';
import { DomainWhereUniqueInputSchema } from './DomainWhereUniqueInputSchema';

export const DomainUncheckedCreateNestedManyWithoutBlockerInputSchema: z.ZodType<Prisma.DomainUncheckedCreateNestedManyWithoutBlockerInput> = z.object({
  create: z.union([ z.lazy(() => DomainCreateWithoutBlockerInputSchema), z.lazy(() => DomainCreateWithoutBlockerInputSchema).array(), z.lazy(() => DomainUncheckedCreateWithoutBlockerInputSchema), z.lazy(() => DomainUncheckedCreateWithoutBlockerInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => DomainCreateOrConnectWithoutBlockerInputSchema), z.lazy(() => DomainCreateOrConnectWithoutBlockerInputSchema).array() ]).optional(),
  createMany: z.lazy(() => DomainCreateManyBlockerInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => DomainWhereUniqueInputSchema), z.lazy(() => DomainWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export default DomainUncheckedCreateNestedManyWithoutBlockerInputSchema;
