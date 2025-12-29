import { z } from 'zod';

export const ListItemScalarFieldEnumSchema = z.enum(['id','listId','contentId','position','addedAt']);

export default ListItemScalarFieldEnumSchema;
