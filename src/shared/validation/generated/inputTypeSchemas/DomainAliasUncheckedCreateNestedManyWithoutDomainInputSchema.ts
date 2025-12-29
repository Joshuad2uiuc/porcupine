import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainAliasCreateWithoutDomainInputSchema } from './DomainAliasCreateWithoutDomainInputSchema';
import { DomainAliasUncheckedCreateWithoutDomainInputSchema } from './DomainAliasUncheckedCreateWithoutDomainInputSchema';
import { DomainAliasCreateOrConnectWithoutDomainInputSchema } from './DomainAliasCreateOrConnectWithoutDomainInputSchema';
import { DomainAliasCreateManyDomainInputEnvelopeSchema } from './DomainAliasCreateManyDomainInputEnvelopeSchema';
import { DomainAliasWhereUniqueInputSchema } from './DomainAliasWhereUniqueInputSchema';

export const DomainAliasUncheckedCreateNestedManyWithoutDomainInputSchema: z.ZodType<Prisma.DomainAliasUncheckedCreateNestedManyWithoutDomainInput> = z.object({
  create: z.union([ z.lazy(() => DomainAliasCreateWithoutDomainInputSchema), z.lazy(() => DomainAliasCreateWithoutDomainInputSchema).array(), z.lazy(() => DomainAliasUncheckedCreateWithoutDomainInputSchema), z.lazy(() => DomainAliasUncheckedCreateWithoutDomainInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => DomainAliasCreateOrConnectWithoutDomainInputSchema), z.lazy(() => DomainAliasCreateOrConnectWithoutDomainInputSchema).array() ]).optional(),
  createMany: z.lazy(() => DomainAliasCreateManyDomainInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => DomainAliasWhereUniqueInputSchema), z.lazy(() => DomainAliasWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export default DomainAliasUncheckedCreateNestedManyWithoutDomainInputSchema;
