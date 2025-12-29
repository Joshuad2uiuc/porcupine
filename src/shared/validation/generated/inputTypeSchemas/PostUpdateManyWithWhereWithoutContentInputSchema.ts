import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { PostScalarWhereInputSchema } from './PostScalarWhereInputSchema';
import { PostUpdateManyMutationInputSchema } from './PostUpdateManyMutationInputSchema';
import { PostUncheckedUpdateManyWithoutContentInputSchema } from './PostUncheckedUpdateManyWithoutContentInputSchema';

export const PostUpdateManyWithWhereWithoutContentInputSchema: z.ZodType<Prisma.PostUpdateManyWithWhereWithoutContentInput> = z.object({
  where: z.lazy(() => PostScalarWhereInputSchema),
  data: z.union([ z.lazy(() => PostUpdateManyMutationInputSchema), z.lazy(() => PostUncheckedUpdateManyWithoutContentInputSchema) ]),
}).strict();

export default PostUpdateManyWithWhereWithoutContentInputSchema;
