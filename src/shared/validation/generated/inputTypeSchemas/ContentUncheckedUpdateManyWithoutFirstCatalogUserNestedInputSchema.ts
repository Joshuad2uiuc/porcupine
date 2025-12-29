import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentCreateWithoutFirstCatalogUserInputSchema } from './ContentCreateWithoutFirstCatalogUserInputSchema';
import { ContentUncheckedCreateWithoutFirstCatalogUserInputSchema } from './ContentUncheckedCreateWithoutFirstCatalogUserInputSchema';
import { ContentCreateOrConnectWithoutFirstCatalogUserInputSchema } from './ContentCreateOrConnectWithoutFirstCatalogUserInputSchema';
import { ContentUpsertWithWhereUniqueWithoutFirstCatalogUserInputSchema } from './ContentUpsertWithWhereUniqueWithoutFirstCatalogUserInputSchema';
import { ContentCreateManyFirstCatalogUserInputEnvelopeSchema } from './ContentCreateManyFirstCatalogUserInputEnvelopeSchema';
import { ContentWhereUniqueInputSchema } from './ContentWhereUniqueInputSchema';
import { ContentUpdateWithWhereUniqueWithoutFirstCatalogUserInputSchema } from './ContentUpdateWithWhereUniqueWithoutFirstCatalogUserInputSchema';
import { ContentUpdateManyWithWhereWithoutFirstCatalogUserInputSchema } from './ContentUpdateManyWithWhereWithoutFirstCatalogUserInputSchema';
import { ContentScalarWhereInputSchema } from './ContentScalarWhereInputSchema';

export const ContentUncheckedUpdateManyWithoutFirstCatalogUserNestedInputSchema: z.ZodType<Prisma.ContentUncheckedUpdateManyWithoutFirstCatalogUserNestedInput> = z.object({
  create: z.union([ z.lazy(() => ContentCreateWithoutFirstCatalogUserInputSchema), z.lazy(() => ContentCreateWithoutFirstCatalogUserInputSchema).array(), z.lazy(() => ContentUncheckedCreateWithoutFirstCatalogUserInputSchema), z.lazy(() => ContentUncheckedCreateWithoutFirstCatalogUserInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => ContentCreateOrConnectWithoutFirstCatalogUserInputSchema), z.lazy(() => ContentCreateOrConnectWithoutFirstCatalogUserInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => ContentUpsertWithWhereUniqueWithoutFirstCatalogUserInputSchema), z.lazy(() => ContentUpsertWithWhereUniqueWithoutFirstCatalogUserInputSchema).array() ]).optional(),
  createMany: z.lazy(() => ContentCreateManyFirstCatalogUserInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => ContentWhereUniqueInputSchema), z.lazy(() => ContentWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => ContentWhereUniqueInputSchema), z.lazy(() => ContentWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => ContentWhereUniqueInputSchema), z.lazy(() => ContentWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => ContentWhereUniqueInputSchema), z.lazy(() => ContentWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => ContentUpdateWithWhereUniqueWithoutFirstCatalogUserInputSchema), z.lazy(() => ContentUpdateWithWhereUniqueWithoutFirstCatalogUserInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => ContentUpdateManyWithWhereWithoutFirstCatalogUserInputSchema), z.lazy(() => ContentUpdateManyWithWhereWithoutFirstCatalogUserInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => ContentScalarWhereInputSchema), z.lazy(() => ContentScalarWhereInputSchema).array() ]).optional(),
}).strict();

export default ContentUncheckedUpdateManyWithoutFirstCatalogUserNestedInputSchema;
