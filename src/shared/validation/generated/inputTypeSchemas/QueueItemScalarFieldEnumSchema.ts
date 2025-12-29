import { z } from 'zod';

export const QueueItemScalarFieldEnumSchema = z.enum(['id','queueId','contentId','position','addedAt']);

export default QueueItemScalarFieldEnumSchema;
