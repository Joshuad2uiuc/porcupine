import { z } from 'zod';
import { ContentTypeSchema } from '../inputTypeSchemas/ContentTypeSchema'

/////////////////////////////////////////
// CONTENT SCHEMA
/////////////////////////////////////////

export const ContentSchema = z.object({
  type: ContentTypeSchema,
  id: z.string(),
  title: z.string(),
  description: z.string().nullable(),
  url: z.string().nullable(),
  isbn: z.string().nullable(),
  coverImage: z.string().nullable(),
  readingTime: z.number().nullable(),
  pages: z.number().nullable(),
  publishedDate: z.coerce.date().nullable(),
  authorId: z.string().nullable(),
  domainId: z.string().nullable(),
  firstCatalogedBy: z.string().nullable(),
  parentId: z.string().nullable(),
  order: z.number().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  deletedAt: z.coerce.date().nullable(),
})

export type Content = z.infer<typeof ContentSchema>

/////////////////////////////////////////
// CONTENT PARTIAL SCHEMA
/////////////////////////////////////////

export const ContentPartialSchema = ContentSchema.partial()

export type ContentPartial = z.infer<typeof ContentPartialSchema>

/////////////////////////////////////////
// CONTENT OPTIONAL DEFAULTS SCHEMA
/////////////////////////////////////////

export const ContentOptionalDefaultsSchema = ContentSchema.merge(z.object({
  id: z.string().optional(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
}))

export type ContentOptionalDefaults = z.infer<typeof ContentOptionalDefaultsSchema>

export default ContentSchema;
