import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { PasswordResetTokenCreateWithoutUserInputSchema } from './PasswordResetTokenCreateWithoutUserInputSchema';
import { PasswordResetTokenUncheckedCreateWithoutUserInputSchema } from './PasswordResetTokenUncheckedCreateWithoutUserInputSchema';
import { PasswordResetTokenCreateOrConnectWithoutUserInputSchema } from './PasswordResetTokenCreateOrConnectWithoutUserInputSchema';
import { PasswordResetTokenUpsertWithWhereUniqueWithoutUserInputSchema } from './PasswordResetTokenUpsertWithWhereUniqueWithoutUserInputSchema';
import { PasswordResetTokenCreateManyUserInputEnvelopeSchema } from './PasswordResetTokenCreateManyUserInputEnvelopeSchema';
import { PasswordResetTokenWhereUniqueInputSchema } from './PasswordResetTokenWhereUniqueInputSchema';
import { PasswordResetTokenUpdateWithWhereUniqueWithoutUserInputSchema } from './PasswordResetTokenUpdateWithWhereUniqueWithoutUserInputSchema';
import { PasswordResetTokenUpdateManyWithWhereWithoutUserInputSchema } from './PasswordResetTokenUpdateManyWithWhereWithoutUserInputSchema';
import { PasswordResetTokenScalarWhereInputSchema } from './PasswordResetTokenScalarWhereInputSchema';

export const PasswordResetTokenUncheckedUpdateManyWithoutUserNestedInputSchema: z.ZodType<Prisma.PasswordResetTokenUncheckedUpdateManyWithoutUserNestedInput> = z.object({
  create: z.union([ z.lazy(() => PasswordResetTokenCreateWithoutUserInputSchema), z.lazy(() => PasswordResetTokenCreateWithoutUserInputSchema).array(), z.lazy(() => PasswordResetTokenUncheckedCreateWithoutUserInputSchema), z.lazy(() => PasswordResetTokenUncheckedCreateWithoutUserInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => PasswordResetTokenCreateOrConnectWithoutUserInputSchema), z.lazy(() => PasswordResetTokenCreateOrConnectWithoutUserInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => PasswordResetTokenUpsertWithWhereUniqueWithoutUserInputSchema), z.lazy(() => PasswordResetTokenUpsertWithWhereUniqueWithoutUserInputSchema).array() ]).optional(),
  createMany: z.lazy(() => PasswordResetTokenCreateManyUserInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => PasswordResetTokenWhereUniqueInputSchema), z.lazy(() => PasswordResetTokenWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => PasswordResetTokenWhereUniqueInputSchema), z.lazy(() => PasswordResetTokenWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => PasswordResetTokenWhereUniqueInputSchema), z.lazy(() => PasswordResetTokenWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => PasswordResetTokenWhereUniqueInputSchema), z.lazy(() => PasswordResetTokenWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => PasswordResetTokenUpdateWithWhereUniqueWithoutUserInputSchema), z.lazy(() => PasswordResetTokenUpdateWithWhereUniqueWithoutUserInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => PasswordResetTokenUpdateManyWithWhereWithoutUserInputSchema), z.lazy(() => PasswordResetTokenUpdateManyWithWhereWithoutUserInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => PasswordResetTokenScalarWhereInputSchema), z.lazy(() => PasswordResetTokenScalarWhereInputSchema).array() ]).optional(),
}).strict();

export default PasswordResetTokenUncheckedUpdateManyWithoutUserNestedInputSchema;
