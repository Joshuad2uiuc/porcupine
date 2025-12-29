import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { MagicLinkTokenWhereUniqueInputSchema } from '../inputTypeSchemas/MagicLinkTokenWhereUniqueInputSchema'

export const MagicLinkTokenFindUniqueOrThrowArgsSchema: z.ZodType<Omit<Prisma.MagicLinkTokenFindUniqueOrThrowArgs, "select">> = z.object({
  where: MagicLinkTokenWhereUniqueInputSchema, 
}).strict();

export default MagicLinkTokenFindUniqueOrThrowArgsSchema;
