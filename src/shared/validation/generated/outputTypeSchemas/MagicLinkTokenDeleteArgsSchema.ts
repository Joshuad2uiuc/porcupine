import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { MagicLinkTokenWhereUniqueInputSchema } from '../inputTypeSchemas/MagicLinkTokenWhereUniqueInputSchema'

export const MagicLinkTokenDeleteArgsSchema: z.ZodType<Omit<Prisma.MagicLinkTokenDeleteArgs, "select">> = z.object({
  where: MagicLinkTokenWhereUniqueInputSchema, 
}).strict();

export default MagicLinkTokenDeleteArgsSchema;
