import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainWhereUniqueInputSchema } from './DomainWhereUniqueInputSchema';
import { DomainCreateWithoutAliasesInputSchema } from './DomainCreateWithoutAliasesInputSchema';
import { DomainUncheckedCreateWithoutAliasesInputSchema } from './DomainUncheckedCreateWithoutAliasesInputSchema';

export const DomainCreateOrConnectWithoutAliasesInputSchema: z.ZodType<Prisma.DomainCreateOrConnectWithoutAliasesInput> = z.object({
  where: z.lazy(() => DomainWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => DomainCreateWithoutAliasesInputSchema), z.lazy(() => DomainUncheckedCreateWithoutAliasesInputSchema) ]),
}).strict();

export default DomainCreateOrConnectWithoutAliasesInputSchema;
