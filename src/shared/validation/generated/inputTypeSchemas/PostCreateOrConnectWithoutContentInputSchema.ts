import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { PostWhereUniqueInputSchema } from './PostWhereUniqueInputSchema';
import { PostCreateWithoutContentInputSchema } from './PostCreateWithoutContentInputSchema';
import { PostUncheckedCreateWithoutContentInputSchema } from './PostUncheckedCreateWithoutContentInputSchema';

export const PostCreateOrConnectWithoutContentInputSchema: z.ZodType<Prisma.PostCreateOrConnectWithoutContentInput> = z.object({
  where: z.lazy(() => PostWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => PostCreateWithoutContentInputSchema), z.lazy(() => PostUncheckedCreateWithoutContentInputSchema) ]),
}).strict();

export default PostCreateOrConnectWithoutContentInputSchema;
