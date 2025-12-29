import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainUpdateWithoutAliasesInputSchema } from './DomainUpdateWithoutAliasesInputSchema';
import { DomainUncheckedUpdateWithoutAliasesInputSchema } from './DomainUncheckedUpdateWithoutAliasesInputSchema';
import { DomainCreateWithoutAliasesInputSchema } from './DomainCreateWithoutAliasesInputSchema';
import { DomainUncheckedCreateWithoutAliasesInputSchema } from './DomainUncheckedCreateWithoutAliasesInputSchema';
import { DomainWhereInputSchema } from './DomainWhereInputSchema';

export const DomainUpsertWithoutAliasesInputSchema: z.ZodType<Prisma.DomainUpsertWithoutAliasesInput> = z.object({
  update: z.union([ z.lazy(() => DomainUpdateWithoutAliasesInputSchema), z.lazy(() => DomainUncheckedUpdateWithoutAliasesInputSchema) ]),
  create: z.union([ z.lazy(() => DomainCreateWithoutAliasesInputSchema), z.lazy(() => DomainUncheckedCreateWithoutAliasesInputSchema) ]),
  where: z.lazy(() => DomainWhereInputSchema).optional(),
}).strict();

export default DomainUpsertWithoutAliasesInputSchema;
