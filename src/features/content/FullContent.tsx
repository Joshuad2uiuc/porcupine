import type { JSX } from 'solid-js';
import { Show } from 'solid-js';

import { Icon, Button } from '../../shared/components';
import { cards, shadows } from '../../shared/styles/tailwind-patterns';
import type { ContentData } from '../../shared/types/content';

import { ContentEditMode } from './components/ContentEditMode';
import { ContentTitle, ContentViewMode } from './components/ContentViewMode';
import { useContentEditing } from './hooks/useContentEditing';

interface User {
  id: string;
  name: string;
  handle: string;
  role: 'USER' | 'MAINTAINER' | 'ADMIN';
}

interface FullContentProps {
  content: ContentData;
  user: User | null;
  onContentUpdate?: (content: ContentData) => void;
}

export default function FullContent(props: FullContentProps): JSX.Element {
  const handleContentUpdate = (content: ContentData) => {
    if (props.onContentUpdate) {
      props.onContentUpdate(content);
    }
  };

  const {
    isEditing,
    isSaving,
    editForm,
    setEditForm,
    canEdit,
    handleEdit,
    handleSave,
    handleCancel
  } = useContentEditing(
    () => props.content,
    () => props.user,
    handleContentUpdate
  );

  return (
    <div class={`${cards.background} rounded-lg ${shadows.sm} border ${cards.border} p-6`}>
      <div class="flex justify-between items-center mb-6">
        <ContentTitle content={props.content} />
        <Show when={canEdit() && !isEditing()}>
          <Button
            onClick={handleEdit}
            variant="outline"
            class="flex items-center gap-2"
          >
            <Icon name="pencil" size={16} />
            Edit
          </Button>
        </Show>
      </div>

      <Show when={!isEditing()}>
        <ContentViewMode content={props.content} />
      </Show>

      <Show when={isEditing()}>
        <ContentEditMode
          editForm={editForm()}
          setEditForm={setEditForm}
          isSaving={isSaving()}
          onSave={() => {
            handleSave().catch(() => {
              // Error handling is done within handleSave
            });
          }}
          onCancel={handleCancel}
        />
      </Show>
    </div>
  );
}
