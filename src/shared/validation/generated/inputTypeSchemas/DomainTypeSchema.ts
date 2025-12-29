import { z } from 'zod';

export const DomainTypeSchema = z.enum(['GENERAL','BOOK_SELLER','BOOK_PLATFORM','LIBRARY','ACADEMIC']);

export type DomainTypeType = `${z.infer<typeof DomainTypeSchema>}`

export default DomainTypeSchema;
