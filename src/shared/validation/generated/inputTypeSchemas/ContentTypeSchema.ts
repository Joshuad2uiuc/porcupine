import { z } from 'zod';

export const ContentTypeSchema = z.enum(['ARTICLE','BOOK','PAPER','ESSAY','BLOG','MAGAZINE','NEWSPAPER','OTHER']);

export type ContentTypeType = `${z.infer<typeof ContentTypeSchema>}`

export default ContentTypeSchema;
