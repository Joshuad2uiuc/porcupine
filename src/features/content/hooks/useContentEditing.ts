import { createSignal, createMemo } from 'solid-js';
import type { Accessor } from 'solid-js';

import { apiClient } from '../../../api/client';
import { useContentActions } from '../../../shared/stores/contentStore';
import type { ContentData } from '../../../shared/types/content';
import { buildUpdateData, transformToContentData } from '../utils/contentEditHelpers';

interface User {
  id: string;
  name: string;
  handle: string;
  role: 'USER' | 'MAINTAINER' | 'ADMIN';
}

export function useContentEditing(
  content: Accessor<ContentData>,
  user: Accessor<User | null>,
  onContentUpdate?: (content: ContentData) => void
) {
  const contentActionsStore = useContentActions();
  const [isEditing, setIsEditing] = createSignal(false);
  const [isSaving, setIsSaving] = createSignal(false);

  const [editForm, setEditForm] = createSignal({
    title: '',
    description: '',
    type: '',
    url: '',
    readingTime: '',
    pages: '',
    publishedDate: '',
    authorName: '',
    domainName: ''
  });

  const canEdit = createMemo(() => {
    const currentUser = user();
    return currentUser && (currentUser.role === 'MAINTAINER' || currentUser.role === 'ADMIN');
  });

  const initializeForm = () => {
    const currentContent = content();
    setEditForm({
      title: currentContent.title,
      description: currentContent.description ?? '',
      type: currentContent.type,
      url: currentContent.url ?? '',
      readingTime: currentContent.readingTime?.toString() ?? '',
      pages: currentContent.pages?.toString() ?? '',
      publishedDate: typeof currentContent.publishedDate === 'string' ? currentContent.publishedDate : (currentContent.publishedDate?.toISOString() ?? ''),
      authorName: currentContent.author?.name ?? '',
      domainName: currentContent.domain ?? ''
    });
  };

  const handleEdit = () => {
    initializeForm();
    setIsEditing(true);
  };

  // Helper to convert publishedDate to string
  const normalizePublishedDate = (date: Date | string | null): string | null => {
    if (!date) {return null;}
    return typeof date === 'string' ? date : date.toISOString();
  };

  const handleSave = async() => {
    setIsSaving(true);

    const currentContent = content();
    const updateData = buildUpdateData(editForm());
    const updatedContentItem = await apiClient.updateContent(currentContent.id, updateData);
    const publishedDateStr = normalizePublishedDate(updatedContentItem.publishedDate);

    const updatedContent = transformToContentData({
      title: updatedContentItem.title,
      description: updatedContentItem.description ?? null,
      type: updatedContentItem.contentType,
      url: updatedContentItem.url ?? null,
      contentUrl: updatedContentItem.contentUrl,
      coverImage: updatedContentItem.coverImage ?? null,
      readingTime: updatedContentItem.readingTime,
      pages: updatedContentItem.pages ?? null,
      author: {
        name: updatedContentItem.author.name,
        id: updatedContentItem.author.id ?? ''
      },
      authors: updatedContentItem.authors ?? [],
      publishedDate: publishedDateStr
    }, currentContent);

    contentActionsStore().updateContent(currentContent.id, {
      id: updatedContent.id,
      title: updatedContent.title,
      type: updatedContentItem.type ?? currentContent.type,
      url: updatedContent.url,
      domain: updatedContentItem.domain,
      authors: updatedContentItem.authors,
      publishedDate: publishedDateStr,
      readingTime: updatedContent.readingTime
    });

    setIsEditing(false);
    onContentUpdate?.(updatedContent);
    setIsSaving(false);
  };

  const handleCancel = () => {
    initializeForm();
    setIsEditing(false);
  };

  return {
    isEditing,
    isSaving,
    editForm,
    setEditForm,
    canEdit,
    handleEdit,
    handleSave,
    handleCancel
  };
}
