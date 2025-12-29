import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { DomainCreateWithoutContentsInputSchema } from './DomainCreateWithoutContentsInputSchema';
import { DomainUncheckedCreateWithoutContentsInputSchema } from './DomainUncheckedCreateWithoutContentsInputSchema';
import { DomainCreateOrConnectWithoutContentsInputSchema } from './DomainCreateOrConnectWithoutContentsInputSchema';
import { DomainUpsertWithoutContentsInputSchema } from './DomainUpsertWithoutContentsInputSchema';
import { DomainWhereInputSchema } from './DomainWhereInputSchema';
import { DomainWhereUniqueInputSchema } from './DomainWhereUniqueInputSchema';
import { DomainUpdateToOneWithWhereWithoutContentsInputSchema } from './DomainUpdateToOneWithWhereWithoutContentsInputSchema';
import { DomainUpdateWithoutContentsInputSchema } from './DomainUpdateWithoutContentsInputSchema';
import { DomainUncheckedUpdateWithoutContentsInputSchema } from './DomainUncheckedUpdateWithoutContentsInputSchema';

export const DomainUpdateOneWithoutContentsNestedInputSchema: z.ZodType<Prisma.DomainUpdateOneWithoutContentsNestedInput> = z.object({
  create: z.union([ z.lazy(() => DomainCreateWithoutContentsInputSchema), z.lazy(() => DomainUncheckedCreateWithoutContentsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => DomainCreateOrConnectWithoutContentsInputSchema).optional(),
  upsert: z.lazy(() => DomainUpsertWithoutContentsInputSchema).optional(),
  disconnect: z.union([ z.boolean(),z.lazy(() => DomainWhereInputSchema) ]).optional(),
  delete: z.union([ z.boolean(),z.lazy(() => DomainWhereInputSchema) ]).optional(),
  connect: z.lazy(() => DomainWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => DomainUpdateToOneWithWhereWithoutContentsInputSchema), z.lazy(() => DomainUpdateWithoutContentsInputSchema), z.lazy(() => DomainUncheckedUpdateWithoutContentsInputSchema) ]).optional(),
}).strict();

export default DomainUpdateOneWithoutContentsNestedInputSchema;
