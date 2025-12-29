import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { MagicLinkTokenWhereUniqueInputSchema } from '../inputTypeSchemas/MagicLinkTokenWhereUniqueInputSchema'
import { MagicLinkTokenCreateInputSchema } from '../inputTypeSchemas/MagicLinkTokenCreateInputSchema'
import { MagicLinkTokenUncheckedCreateInputSchema } from '../inputTypeSchemas/MagicLinkTokenUncheckedCreateInputSchema'
import { MagicLinkTokenUpdateInputSchema } from '../inputTypeSchemas/MagicLinkTokenUpdateInputSchema'
import { MagicLinkTokenUncheckedUpdateInputSchema } from '../inputTypeSchemas/MagicLinkTokenUncheckedUpdateInputSchema'

export const MagicLinkTokenUpsertArgsSchema: z.ZodType<Omit<Prisma.MagicLinkTokenUpsertArgs, "select">> = z.object({
  where: MagicLinkTokenWhereUniqueInputSchema, 
  create: z.union([ MagicLinkTokenCreateInputSchema, MagicLinkTokenUncheckedCreateInputSchema ]),
  update: z.union([ MagicLinkTokenUpdateInputSchema, MagicLinkTokenUncheckedUpdateInputSchema ]),
}).strict();

export default MagicLinkTokenUpsertArgsSchema;
