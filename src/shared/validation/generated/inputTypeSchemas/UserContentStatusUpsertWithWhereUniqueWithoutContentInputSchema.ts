import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { UserContentStatusWhereUniqueInputSchema } from './UserContentStatusWhereUniqueInputSchema';
import { UserContentStatusUpdateWithoutContentInputSchema } from './UserContentStatusUpdateWithoutContentInputSchema';
import { UserContentStatusUncheckedUpdateWithoutContentInputSchema } from './UserContentStatusUncheckedUpdateWithoutContentInputSchema';
import { UserContentStatusCreateWithoutContentInputSchema } from './UserContentStatusCreateWithoutContentInputSchema';
import { UserContentStatusUncheckedCreateWithoutContentInputSchema } from './UserContentStatusUncheckedCreateWithoutContentInputSchema';

export const UserContentStatusUpsertWithWhereUniqueWithoutContentInputSchema: z.ZodType<Prisma.UserContentStatusUpsertWithWhereUniqueWithoutContentInput> = z.object({
  where: z.lazy(() => UserContentStatusWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => UserContentStatusUpdateWithoutContentInputSchema), z.lazy(() => UserContentStatusUncheckedUpdateWithoutContentInputSchema) ]),
  create: z.union([ z.lazy(() => UserContentStatusCreateWithoutContentInputSchema), z.lazy(() => UserContentStatusUncheckedCreateWithoutContentInputSchema) ]),
}).strict();

export default UserContentStatusUpsertWithWhereUniqueWithoutContentInputSchema;
