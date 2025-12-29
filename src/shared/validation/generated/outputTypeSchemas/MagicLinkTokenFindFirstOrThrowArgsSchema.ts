import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { MagicLinkTokenWhereInputSchema } from '../inputTypeSchemas/MagicLinkTokenWhereInputSchema'
import { MagicLinkTokenOrderByWithRelationInputSchema } from '../inputTypeSchemas/MagicLinkTokenOrderByWithRelationInputSchema'
import { MagicLinkTokenWhereUniqueInputSchema } from '../inputTypeSchemas/MagicLinkTokenWhereUniqueInputSchema'
import { MagicLinkTokenScalarFieldEnumSchema } from '../inputTypeSchemas/MagicLinkTokenScalarFieldEnumSchema'

export const MagicLinkTokenFindFirstOrThrowArgsSchema: z.ZodType<Omit<Prisma.MagicLinkTokenFindFirstOrThrowArgs, "select">> = z.object({
  where: MagicLinkTokenWhereInputSchema.optional(), 
  orderBy: z.union([ MagicLinkTokenOrderByWithRelationInputSchema.array(), MagicLinkTokenOrderByWithRelationInputSchema ]).optional(),
  cursor: MagicLinkTokenWhereUniqueInputSchema.optional(), 
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ MagicLinkTokenScalarFieldEnumSchema, MagicLinkTokenScalarFieldEnumSchema.array() ]).optional(),
}).strict();

export default MagicLinkTokenFindFirstOrThrowArgsSchema;
