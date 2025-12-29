import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainWhereInputSchema } from './DomainWhereInputSchema';
import { DomainUpdateWithoutAliasesInputSchema } from './DomainUpdateWithoutAliasesInputSchema';
import { DomainUncheckedUpdateWithoutAliasesInputSchema } from './DomainUncheckedUpdateWithoutAliasesInputSchema';

export const DomainUpdateToOneWithWhereWithoutAliasesInputSchema: z.ZodType<Prisma.DomainUpdateToOneWithWhereWithoutAliasesInput> = z.object({
  where: z.lazy(() => DomainWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => DomainUpdateWithoutAliasesInputSchema), z.lazy(() => DomainUncheckedUpdateWithoutAliasesInputSchema) ]),
}).strict();

export default DomainUpdateToOneWithWhereWithoutAliasesInputSchema;
