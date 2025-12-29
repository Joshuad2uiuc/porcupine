import { z } from 'zod';

export const ContentScalarFieldEnumSchema = z.enum(['id','title','description','type','url','isbn','coverImage','readingTime','pages','publishedDate','authorId','domainId','firstCatalogedBy','parentId','order','createdAt','updatedAt','deletedAt']);

export default ContentScalarFieldEnumSchema;
