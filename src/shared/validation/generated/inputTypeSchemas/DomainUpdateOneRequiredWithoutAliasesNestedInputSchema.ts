import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainCreateWithoutAliasesInputSchema } from './DomainCreateWithoutAliasesInputSchema';
import { DomainUncheckedCreateWithoutAliasesInputSchema } from './DomainUncheckedCreateWithoutAliasesInputSchema';
import { DomainCreateOrConnectWithoutAliasesInputSchema } from './DomainCreateOrConnectWithoutAliasesInputSchema';
import { DomainUpsertWithoutAliasesInputSchema } from './DomainUpsertWithoutAliasesInputSchema';
import { DomainWhereUniqueInputSchema } from './DomainWhereUniqueInputSchema';
import { DomainUpdateToOneWithWhereWithoutAliasesInputSchema } from './DomainUpdateToOneWithWhereWithoutAliasesInputSchema';
import { DomainUpdateWithoutAliasesInputSchema } from './DomainUpdateWithoutAliasesInputSchema';
import { DomainUncheckedUpdateWithoutAliasesInputSchema } from './DomainUncheckedUpdateWithoutAliasesInputSchema';

export const DomainUpdateOneRequiredWithoutAliasesNestedInputSchema: z.ZodType<Prisma.DomainUpdateOneRequiredWithoutAliasesNestedInput> = z.object({
  create: z.union([ z.lazy(() => DomainCreateWithoutAliasesInputSchema), z.lazy(() => DomainUncheckedCreateWithoutAliasesInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => DomainCreateOrConnectWithoutAliasesInputSchema).optional(),
  upsert: z.lazy(() => DomainUpsertWithoutAliasesInputSchema).optional(),
  connect: z.lazy(() => DomainWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => DomainUpdateToOneWithWhereWithoutAliasesInputSchema), z.lazy(() => DomainUpdateWithoutAliasesInputSchema), z.lazy(() => DomainUncheckedUpdateWithoutAliasesInputSchema) ]).optional(),
}).strict();

export default DomainUpdateOneRequiredWithoutAliasesNestedInputSchema;
