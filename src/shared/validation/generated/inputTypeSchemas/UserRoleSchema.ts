import { z } from 'zod';

export const UserRoleSchema = z.enum(['USER','MAINTAINER','ADMIN']);

export type UserRoleType = `${z.infer<typeof UserRoleSchema>}`

export default UserRoleSchema;
