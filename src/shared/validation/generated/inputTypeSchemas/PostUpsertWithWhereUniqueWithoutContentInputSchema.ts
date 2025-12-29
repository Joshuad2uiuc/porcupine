import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { PostWhereUniqueInputSchema } from './PostWhereUniqueInputSchema';
import { PostUpdateWithoutContentInputSchema } from './PostUpdateWithoutContentInputSchema';
import { PostUncheckedUpdateWithoutContentInputSchema } from './PostUncheckedUpdateWithoutContentInputSchema';
import { PostCreateWithoutContentInputSchema } from './PostCreateWithoutContentInputSchema';
import { PostUncheckedCreateWithoutContentInputSchema } from './PostUncheckedCreateWithoutContentInputSchema';

export const PostUpsertWithWhereUniqueWithoutContentInputSchema: z.ZodType<Prisma.PostUpsertWithWhereUniqueWithoutContentInput> = z.object({
  where: z.lazy(() => PostWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => PostUpdateWithoutContentInputSchema), z.lazy(() => PostUncheckedUpdateWithoutContentInputSchema) ]),
  create: z.union([ z.lazy(() => PostCreateWithoutContentInputSchema), z.lazy(() => PostUncheckedCreateWithoutContentInputSchema) ]),
}).strict();

export default PostUpsertWithWhereUniqueWithoutContentInputSchema;
