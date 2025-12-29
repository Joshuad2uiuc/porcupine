import { z } from 'zod';

export const DomainStatusSchema = z.enum(['PENDING','APPROVED','DENIED']);

export type DomainStatusType = `${z.infer<typeof DomainStatusSchema>}`

export default DomainStatusSchema;
