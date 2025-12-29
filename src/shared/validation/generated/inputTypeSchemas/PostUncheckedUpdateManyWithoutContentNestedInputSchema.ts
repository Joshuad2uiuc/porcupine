import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { PostCreateWithoutContentInputSchema } from './PostCreateWithoutContentInputSchema';
import { PostUncheckedCreateWithoutContentInputSchema } from './PostUncheckedCreateWithoutContentInputSchema';
import { PostCreateOrConnectWithoutContentInputSchema } from './PostCreateOrConnectWithoutContentInputSchema';
import { PostUpsertWithWhereUniqueWithoutContentInputSchema } from './PostUpsertWithWhereUniqueWithoutContentInputSchema';
import { PostCreateManyContentInputEnvelopeSchema } from './PostCreateManyContentInputEnvelopeSchema';
import { PostWhereUniqueInputSchema } from './PostWhereUniqueInputSchema';
import { PostUpdateWithWhereUniqueWithoutContentInputSchema } from './PostUpdateWithWhereUniqueWithoutContentInputSchema';
import { PostUpdateManyWithWhereWithoutContentInputSchema } from './PostUpdateManyWithWhereWithoutContentInputSchema';
import { PostScalarWhereInputSchema } from './PostScalarWhereInputSchema';

export const PostUncheckedUpdateManyWithoutContentNestedInputSchema: z.ZodType<Prisma.PostUncheckedUpdateManyWithoutContentNestedInput> = z.object({
  create: z.union([ z.lazy(() => PostCreateWithoutContentInputSchema), z.lazy(() => PostCreateWithoutContentInputSchema).array(), z.lazy(() => PostUncheckedCreateWithoutContentInputSchema), z.lazy(() => PostUncheckedCreateWithoutContentInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => PostCreateOrConnectWithoutContentInputSchema), z.lazy(() => PostCreateOrConnectWithoutContentInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => PostUpsertWithWhereUniqueWithoutContentInputSchema), z.lazy(() => PostUpsertWithWhereUniqueWithoutContentInputSchema).array() ]).optional(),
  createMany: z.lazy(() => PostCreateManyContentInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => PostWhereUniqueInputSchema), z.lazy(() => PostWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => PostWhereUniqueInputSchema), z.lazy(() => PostWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => PostWhereUniqueInputSchema), z.lazy(() => PostWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => PostWhereUniqueInputSchema), z.lazy(() => PostWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => PostUpdateWithWhereUniqueWithoutContentInputSchema), z.lazy(() => PostUpdateWithWhereUniqueWithoutContentInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => PostUpdateManyWithWhereWithoutContentInputSchema), z.lazy(() => PostUpdateManyWithWhereWithoutContentInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => PostScalarWhereInputSchema), z.lazy(() => PostScalarWhereInputSchema).array() ]).optional(),
}).strict();

export default PostUncheckedUpdateManyWithoutContentNestedInputSchema;
