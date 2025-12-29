import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { MagicLinkTokenUpdateInputSchema } from '../inputTypeSchemas/MagicLinkTokenUpdateInputSchema'
import { MagicLinkTokenUncheckedUpdateInputSchema } from '../inputTypeSchemas/MagicLinkTokenUncheckedUpdateInputSchema'
import { MagicLinkTokenWhereUniqueInputSchema } from '../inputTypeSchemas/MagicLinkTokenWhereUniqueInputSchema'

export const MagicLinkTokenUpdateArgsSchema: z.ZodType<Omit<Prisma.MagicLinkTokenUpdateArgs, "select">> = z.object({
  data: z.union([ MagicLinkTokenUpdateInputSchema, MagicLinkTokenUncheckedUpdateInputSchema ]),
  where: MagicLinkTokenWhereUniqueInputSchema, 
}).strict();

export default MagicLinkTokenUpdateArgsSchema;
