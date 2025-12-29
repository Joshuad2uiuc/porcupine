import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { QueueItemWhereInputSchema } from '../inputTypeSchemas/QueueItemWhereInputSchema'
import { QueueItemOrderByWithRelationInputSchema } from '../inputTypeSchemas/QueueItemOrderByWithRelationInputSchema'
import { QueueItemWhereUniqueInputSchema } from '../inputTypeSchemas/QueueItemWhereUniqueInputSchema'
import { QueueItemScalarFieldEnumSchema } from '../inputTypeSchemas/QueueItemScalarFieldEnumSchema'

export const QueueItemFindFirstOrThrowArgsSchema: z.ZodType<Omit<Prisma.QueueItemFindFirstOrThrowArgs, "select" | "include">> = z.object({
  where: QueueItemWhereInputSchema.optional(), 
  orderBy: z.union([ QueueItemOrderByWithRelationInputSchema.array(), QueueItemOrderByWithRelationInputSchema ]).optional(),
  cursor: QueueItemWhereUniqueInputSchema.optional(), 
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ QueueItemScalarFieldEnumSchema, QueueItemScalarFieldEnumSchema.array() ]).optional(),
}).strict();

export default QueueItemFindFirstOrThrowArgsSchema;
