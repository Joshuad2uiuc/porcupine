import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { QueueWhereInputSchema } from '../inputTypeSchemas/QueueWhereInputSchema'
import { QueueOrderByWithRelationInputSchema } from '../inputTypeSchemas/QueueOrderByWithRelationInputSchema'
import { QueueWhereUniqueInputSchema } from '../inputTypeSchemas/QueueWhereUniqueInputSchema'
import { QueueScalarFieldEnumSchema } from '../inputTypeSchemas/QueueScalarFieldEnumSchema'

export const QueueFindFirstOrThrowArgsSchema: z.ZodType<Omit<Prisma.QueueFindFirstOrThrowArgs, "select" | "include">> = z.object({
  where: QueueWhereInputSchema.optional(), 
  orderBy: z.union([ QueueOrderByWithRelationInputSchema.array(), QueueOrderByWithRelationInputSchema ]).optional(),
  cursor: QueueWhereUniqueInputSchema.optional(), 
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ QueueScalarFieldEnumSchema, QueueScalarFieldEnumSchema.array() ]).optional(),
}).strict();

export default QueueFindFirstOrThrowArgsSchema;
