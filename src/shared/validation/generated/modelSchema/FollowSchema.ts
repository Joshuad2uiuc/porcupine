import { z } from 'zod';

/////////////////////////////////////////
// FOLLOW SCHEMA
/////////////////////////////////////////

export const FollowSchema = z.object({
  id: z.number(),
  followerId: z.string(),
  followingId: z.string(),
  createdAt: z.coerce.date(),
})

export type Follow = z.infer<typeof FollowSchema>

/////////////////////////////////////////
// FOLLOW PARTIAL SCHEMA
/////////////////////////////////////////

export const FollowPartialSchema = FollowSchema.partial()

export type FollowPartial = z.infer<typeof FollowPartialSchema>

/////////////////////////////////////////
// FOLLOW OPTIONAL DEFAULTS SCHEMA
/////////////////////////////////////////

export const FollowOptionalDefaultsSchema = FollowSchema.merge(z.object({
  id: z.number().optional(),
  createdAt: z.coerce.date().optional(),
}))

export type FollowOptionalDefaults = z.infer<typeof FollowOptionalDefaultsSchema>

export default FollowSchema;
