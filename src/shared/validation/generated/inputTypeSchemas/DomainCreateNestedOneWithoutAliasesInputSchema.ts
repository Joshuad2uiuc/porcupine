import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainCreateWithoutAliasesInputSchema } from './DomainCreateWithoutAliasesInputSchema';
import { DomainUncheckedCreateWithoutAliasesInputSchema } from './DomainUncheckedCreateWithoutAliasesInputSchema';
import { DomainCreateOrConnectWithoutAliasesInputSchema } from './DomainCreateOrConnectWithoutAliasesInputSchema';
import { DomainWhereUniqueInputSchema } from './DomainWhereUniqueInputSchema';

export const DomainCreateNestedOneWithoutAliasesInputSchema: z.ZodType<Prisma.DomainCreateNestedOneWithoutAliasesInput> = z.object({
  create: z.union([ z.lazy(() => DomainCreateWithoutAliasesInputSchema), z.lazy(() => DomainUncheckedCreateWithoutAliasesInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => DomainCreateOrConnectWithoutAliasesInputSchema).optional(),
  connect: z.lazy(() => DomainWhereUniqueInputSchema).optional(),
}).strict();

export default DomainCreateNestedOneWithoutAliasesInputSchema;
