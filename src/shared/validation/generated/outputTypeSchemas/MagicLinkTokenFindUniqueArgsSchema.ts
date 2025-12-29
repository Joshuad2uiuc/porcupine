import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { MagicLinkTokenWhereUniqueInputSchema } from '../inputTypeSchemas/MagicLinkTokenWhereUniqueInputSchema'

export const MagicLinkTokenFindUniqueArgsSchema: z.ZodType<Omit<Prisma.MagicLinkTokenFindUniqueArgs, "select">> = z.object({
  where: MagicLinkTokenWhereUniqueInputSchema, 
}).strict();

export default MagicLinkTokenFindUniqueArgsSchema;
