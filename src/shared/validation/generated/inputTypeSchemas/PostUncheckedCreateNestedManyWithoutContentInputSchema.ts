import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { PostCreateWithoutContentInputSchema } from './PostCreateWithoutContentInputSchema';
import { PostUncheckedCreateWithoutContentInputSchema } from './PostUncheckedCreateWithoutContentInputSchema';
import { PostCreateOrConnectWithoutContentInputSchema } from './PostCreateOrConnectWithoutContentInputSchema';
import { PostCreateManyContentInputEnvelopeSchema } from './PostCreateManyContentInputEnvelopeSchema';
import { PostWhereUniqueInputSchema } from './PostWhereUniqueInputSchema';

export const PostUncheckedCreateNestedManyWithoutContentInputSchema: z.ZodType<Prisma.PostUncheckedCreateNestedManyWithoutContentInput> = z.object({
  create: z.union([ z.lazy(() => PostCreateWithoutContentInputSchema), z.lazy(() => PostCreateWithoutContentInputSchema).array(), z.lazy(() => PostUncheckedCreateWithoutContentInputSchema), z.lazy(() => PostUncheckedCreateWithoutContentInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => PostCreateOrConnectWithoutContentInputSchema), z.lazy(() => PostCreateOrConnectWithoutContentInputSchema).array() ]).optional(),
  createMany: z.lazy(() => PostCreateManyContentInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => PostWhereUniqueInputSchema), z.lazy(() => PostWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export default PostUncheckedCreateNestedManyWithoutContentInputSchema;
