import type { ContentData, ContentType } from '../../../shared/types/content';
import type { CreateContentInput } from '../../../shared/validation/schemas';

interface EditFormData {
  title: string;
  description: string;
  type: string;
  url: string;
  readingTime: string;
  pages: string;
  publishedDate: string;
  authorName: string;
  domainName: string;
}

export function buildUpdateData(form: EditFormData): Partial<CreateContentInput> {
  return {
    title: form.title.trim(),
    type: form.type.toUpperCase() as 'ARTICLE' | 'BOOK' | 'PAPER' | 'ESSAY' | 'BLOG' | 'MAGAZINE' | 'NEWSPAPER' | 'OTHER',
    ...(form.description.trim() && { description: form.description.trim() }),
    ...(form.url.trim() && { url: form.url.trim() }),
    ...(form.readingTime && { readingTime: Number.parseInt(form.readingTime) }),
    ...(form.pages && { pages: Number.parseInt(form.pages) }),
    ...(form.publishedDate.trim() && { publishedDate: form.publishedDate.trim() }),
    ...(form.authorName.trim() && { authorName: form.authorName.trim() }),
    ...(form.domainName.trim() && { domainName: form.domainName.trim() })
  };
}

export function transformToContentData(
  updatedContentItem: {
    title: string;
    description: string | null;
    type: string | null;
    url: string | null;
    contentUrl: string | null;
    coverImage: string | null;
    readingTime: number | null;
    pages: number | null;
    author: { name: string; id: string };
    authors: string[];
    publishedDate: string | null;
  },
  currentContent: ContentData
): ContentData {
  const contentType: ContentType = (updatedContentItem.type?.toLowerCase() ?? currentContent.type) as ContentType;
  const contentUrlFinal = updatedContentItem.url ?? updatedContentItem.contentUrl;
  return {
    ...currentContent,
    title: updatedContentItem.title,
    description: updatedContentItem.description ?? currentContent.description,
    type: contentType,
    url: contentUrlFinal ?? currentContent.url,
    coverImage: updatedContentItem.coverImage ?? currentContent.coverImage,
    readingTime: updatedContentItem.readingTime ?? currentContent.readingTime,
    pages: updatedContentItem.pages ?? currentContent.pages,
    author: {
      name: updatedContentItem.author.name,
      id: updatedContentItem.author.id
    },
    authors: updatedContentItem.authors,
    publishedDate: updatedContentItem.publishedDate ?? currentContent.publishedDate
  };
}
