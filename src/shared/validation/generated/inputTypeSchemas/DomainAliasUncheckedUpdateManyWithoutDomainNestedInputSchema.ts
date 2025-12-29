import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainAliasCreateWithoutDomainInputSchema } from './DomainAliasCreateWithoutDomainInputSchema';
import { DomainAliasUncheckedCreateWithoutDomainInputSchema } from './DomainAliasUncheckedCreateWithoutDomainInputSchema';
import { DomainAliasCreateOrConnectWithoutDomainInputSchema } from './DomainAliasCreateOrConnectWithoutDomainInputSchema';
import { DomainAliasUpsertWithWhereUniqueWithoutDomainInputSchema } from './DomainAliasUpsertWithWhereUniqueWithoutDomainInputSchema';
import { DomainAliasCreateManyDomainInputEnvelopeSchema } from './DomainAliasCreateManyDomainInputEnvelopeSchema';
import { DomainAliasWhereUniqueInputSchema } from './DomainAliasWhereUniqueInputSchema';
import { DomainAliasUpdateWithWhereUniqueWithoutDomainInputSchema } from './DomainAliasUpdateWithWhereUniqueWithoutDomainInputSchema';
import { DomainAliasUpdateManyWithWhereWithoutDomainInputSchema } from './DomainAliasUpdateManyWithWhereWithoutDomainInputSchema';
import { DomainAliasScalarWhereInputSchema } from './DomainAliasScalarWhereInputSchema';

export const DomainAliasUncheckedUpdateManyWithoutDomainNestedInputSchema: z.ZodType<Prisma.DomainAliasUncheckedUpdateManyWithoutDomainNestedInput> = z.object({
  create: z.union([ z.lazy(() => DomainAliasCreateWithoutDomainInputSchema), z.lazy(() => DomainAliasCreateWithoutDomainInputSchema).array(), z.lazy(() => DomainAliasUncheckedCreateWithoutDomainInputSchema), z.lazy(() => DomainAliasUncheckedCreateWithoutDomainInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => DomainAliasCreateOrConnectWithoutDomainInputSchema), z.lazy(() => DomainAliasCreateOrConnectWithoutDomainInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => DomainAliasUpsertWithWhereUniqueWithoutDomainInputSchema), z.lazy(() => DomainAliasUpsertWithWhereUniqueWithoutDomainInputSchema).array() ]).optional(),
  createMany: z.lazy(() => DomainAliasCreateManyDomainInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => DomainAliasWhereUniqueInputSchema), z.lazy(() => DomainAliasWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => DomainAliasWhereUniqueInputSchema), z.lazy(() => DomainAliasWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => DomainAliasWhereUniqueInputSchema), z.lazy(() => DomainAliasWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => DomainAliasWhereUniqueInputSchema), z.lazy(() => DomainAliasWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => DomainAliasUpdateWithWhereUniqueWithoutDomainInputSchema), z.lazy(() => DomainAliasUpdateWithWhereUniqueWithoutDomainInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => DomainAliasUpdateManyWithWhereWithoutDomainInputSchema), z.lazy(() => DomainAliasUpdateManyWithWhereWithoutDomainInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => DomainAliasScalarWhereInputSchema), z.lazy(() => DomainAliasScalarWhereInputSchema).array() ]).optional(),
}).strict();

export default DomainAliasUncheckedUpdateManyWithoutDomainNestedInputSchema;
