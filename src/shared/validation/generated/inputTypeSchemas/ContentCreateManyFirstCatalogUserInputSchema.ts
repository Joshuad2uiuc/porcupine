import type { Prisma } from '@prisma/client';

import { z } from 'zod';
import { ContentTypeSchema } from './ContentTypeSchema';

export const ContentCreateManyFirstCatalogUserInputSchema: z.ZodType<Prisma.ContentCreateManyFirstCatalogUserInput> = z.object({
  id: z.string().optional(),
  title: z.string(),
  description: z.string().optional().nullable(),
  type: z.lazy(() => ContentTypeSchema),
  url: z.string().optional().nullable(),
  isbn: z.string().optional().nullable(),
  coverImage: z.string().optional().nullable(),
  readingTime: z.number().optional().nullable(),
  pages: z.number().optional().nullable(),
  publishedDate: z.coerce.date().optional().nullable(),
  authorId: z.string().optional().nullable(),
  domainId: z.string().optional().nullable(),
  parentId: z.string().optional().nullable(),
  order: z.number().optional().nullable(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
  deletedAt: z.coerce.date().optional().nullable(),
}).strict();

export default ContentCreateManyFirstCatalogUserInputSchema;
