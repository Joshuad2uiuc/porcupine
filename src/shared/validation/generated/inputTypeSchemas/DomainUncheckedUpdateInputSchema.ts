import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { StringFieldUpdateOperationsInputSchema } from './StringFieldUpdateOperationsInputSchema';
import { DateTimeFieldUpdateOperationsInputSchema } from './DateTimeFieldUpdateOperationsInputSchema';
import { DomainTypeSchema } from './DomainTypeSchema';
import { EnumDomainTypeFieldUpdateOperationsInputSchema } from './EnumDomainTypeFieldUpdateOperationsInputSchema';
import { DomainStatusSchema } from './DomainStatusSchema';
import { EnumDomainStatusFieldUpdateOperationsInputSchema } from './EnumDomainStatusFieldUpdateOperationsInputSchema';
import { BoolFieldUpdateOperationsInputSchema } from './BoolFieldUpdateOperationsInputSchema';
import { NullableDateTimeFieldUpdateOperationsInputSchema } from './NullableDateTimeFieldUpdateOperationsInputSchema';
import { NullableStringFieldUpdateOperationsInputSchema } from './NullableStringFieldUpdateOperationsInputSchema';
import { ContentUncheckedUpdateManyWithoutDomainNestedInputSchema } from './ContentUncheckedUpdateManyWithoutDomainNestedInputSchema';
import { DomainAliasUncheckedUpdateManyWithoutDomainNestedInputSchema } from './DomainAliasUncheckedUpdateManyWithoutDomainNestedInputSchema';

export const DomainUncheckedUpdateInputSchema: z.ZodType<Prisma.DomainUncheckedUpdateInput> = z.object({
  id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  createdAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updatedAt: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  type: z.union([ z.lazy(() => DomainTypeSchema), z.lazy(() => EnumDomainTypeFieldUpdateOperationsInputSchema) ]).optional(),
  status: z.union([ z.lazy(() => DomainStatusSchema), z.lazy(() => EnumDomainStatusFieldUpdateOperationsInputSchema) ]).optional(),
  isBlocked: z.union([ z.boolean(),z.lazy(() => BoolFieldUpdateOperationsInputSchema) ]).optional(),
  blockedAt: z.union([ z.coerce.date(),z.lazy(() => NullableDateTimeFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  blockedBy: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  blockReason: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  contents: z.lazy(() => ContentUncheckedUpdateManyWithoutDomainNestedInputSchema).optional(),
  aliases: z.lazy(() => DomainAliasUncheckedUpdateManyWithoutDomainNestedInputSchema).optional(),
}).strict();

export default DomainUncheckedUpdateInputSchema;
