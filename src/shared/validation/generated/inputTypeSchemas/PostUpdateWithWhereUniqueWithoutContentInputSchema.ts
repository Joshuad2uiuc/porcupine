import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { PostWhereUniqueInputSchema } from './PostWhereUniqueInputSchema';
import { PostUpdateWithoutContentInputSchema } from './PostUpdateWithoutContentInputSchema';
import { PostUncheckedUpdateWithoutContentInputSchema } from './PostUncheckedUpdateWithoutContentInputSchema';

export const PostUpdateWithWhereUniqueWithoutContentInputSchema: z.ZodType<Prisma.PostUpdateWithWhereUniqueWithoutContentInput> = z.object({
  where: z.lazy(() => PostWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => PostUpdateWithoutContentInputSchema), z.lazy(() => PostUncheckedUpdateWithoutContentInputSchema) ]),
}).strict();

export default PostUpdateWithWhereUniqueWithoutContentInputSchema;
