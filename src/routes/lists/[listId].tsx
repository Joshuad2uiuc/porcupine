import type { User } from '@prisma/client';
import { useParams, useNavigate } from '@solidjs/router';
import { createSignal, createMemo, onMount, Suspense, Show } from 'solid-js';

import { apiClient } from '../../api/client';
import { Content } from '../../features/content';
import { useListDetail } from '../../features/lists/hooks/useListDetail';
import { CollectionDetail } from '../../shared/components';
import type { CollectionItem } from '../../shared/components/collections/CollectionDetail';
import { ContentFeed } from '../../shared/components/ContentFeed';
import { typography } from '../../shared/styles/tailwind-patterns';
import type { ContentData } from '../../shared/types/content';
import { ErrorLogger } from '../../shared/utils/errorHandling';

import { ListEditModal } from './components/ListEditModal';
import { useListActions } from './hooks/useListActions';
import { useListEditForm } from './hooks/useListEditForm';

// Helper function to fetch current user
async function fetchCurrentUser(): Promise<User | null> {
  return apiClient.getCurrentUser();
}

// Helper to check ownership
function checkOwnership(list: unknown, user: User | null): boolean {
  if (!list || !user) {return false;}
  const typedList = list as { ownerId?: string };
  return !!(typedList.ownerId && typedList.ownerId === user.id);
}

// Helper to prepare edit form data from list
function prepareEditFormData(list: unknown) {
  const typedList = list as { title?: string; description?: string; isPublic?: boolean; visibility?: string };
  return {
    title: typedList.title ?? '',
    description: typedList.description ?? '',
    isPublic: typedList.isPublic ?? typedList.visibility === 'public'
  };
}

interface ListHandlers {
  delete: () => Promise<void>;
  edit: () => Promise<void>;
  submitEdit: () => Promise<void>;
  removeItem: (contentId: string) => Promise<void>;
}

interface CreateHandlersParams {
  deleteList: () => Promise<void>;
  navigate: (path: string) => void;
  isOwner: () => boolean;
  list: () => unknown;
  editForm: ReturnType<typeof useListEditForm>;
  updateList: (data: { title: string; description: string; isPublic: boolean }) => Promise<void>;
  actions: ReturnType<typeof useListActions>;
  removeItem: (contentId: string) => Promise<void>;
}

// Helper to create handlers
function createHandlers(params: CreateHandlersParams): ListHandlers {
  const { deleteList, navigate, isOwner, list, editForm, updateList, actions, removeItem } = params;

  return {
    delete: async() => {
      await deleteList();
      ErrorLogger.info('List deleted successfully, navigating to /lists', 'LIST_DETAIL');
      navigate('/lists');
    },
    edit: async() => {
      ErrorLogger.info(`Edit list clicked, isOwner: ${isOwner()}`, 'LIST_DETAIL');
      if (!isOwner() || !list()) {return;}
      editForm.openEditModal(prepareEditFormData(list()));
    },
    submitEdit: async() => {
      if (!editForm.validateForm()) {return;}
      const formData = editForm.editFormData();
      const updateData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        isPublic: formData.isPublic
      };
      await updateList(updateData);
      editForm.closeEditModal();
    },
    removeItem: async(contentId: string) => {
      await actions.handleRemoveItem(contentId);
      await removeItem(contentId);
      ErrorLogger.info('Item removed successfully', 'LIST_DETAIL');
    }
  };
}

// Helper to build owner props
function buildOwnerProps(
  isOwner: () => boolean,
  handlers: ListHandlers,
  actions: ReturnType<typeof useListActions>
) {
  if (!isOwner()) {
    return {};
  }
  return {
    onEdit: () => {
      handlers.edit().catch(() => {});
    },
    onDelete: () => {
      actions.handleDeleteList().catch(() => {});
    },
    onRemoveItem: (contentId: string) => {
      handlers.removeItem(contentId).catch(() => {});
    },
    onMoveItemUp: (contentId: string) => {
      actions.handleMoveItemUp(contentId).catch(() => {});
    },
    onMoveItemDown: (contentId: string) => {
      actions.handleMoveItemDown(contentId).catch(() => {});
    }
  };
}

// Viewer component for non-owners - uses simple ContentFeed
interface ListViewerProps {
  list: () => unknown;
  items: () => ContentData[];
  loading: () => boolean;
  onRefresh: () => void;
}

function ListViewer(props: ListViewerProps) {
  return (
    <div class="space-y-6">
      {/* List header for viewers */}
      <Show when={props.list()}>
        {(listData) => {
          const data = listData() as { title?: string; name?: string; description?: string };
          return (
            <div class="mb-6">
              <h1 class={typography.pageTitle}>{data.title ?? data.name}</h1>
              <Show when={data.description}>
                <p class="text-tertiary mt-2">{data.description}</p>
              </Show>
            </div>
          );
        }}
      </Show>

      <ContentFeed
        items={props.items()}
        loading={props.loading()}
        gap="lg"
        renderItem={(item) => (
          <Content
            item={item}
            onLibraryRefresh={props.onRefresh}
            onQueueRefresh={props.onRefresh}
            onListRefresh={props.onRefresh}
            onReadingStatusRefresh={props.onRefresh}
            viewContext="viewer"
          />
        )}
        emptyState={{
          icon: 'list',
          title: 'This list is empty',
          description: 'No items have been added to this list yet',
        }}
      />
    </div>
  );
}

// List detail page content that requires authentication
function ListDetailPageContent() {
  const params = useParams();
  const navigate = useNavigate();

  ErrorLogger.info(`Component mounted with listId: ${params.listId}`, 'LIST_DETAIL');

  // Use the custom hook for list data management
  const { list, items, loading, error, removeItem, deleteList, updateList, refetch } = useListDetail(params.listId ?? '');

  // Track current user for ownership checking
  const [currentUser, setCurrentUser] = createSignal<User | null>(null);

  // Fetch current user on mount
  onMount(() => {
    fetchCurrentUser().then(setCurrentUser).catch(() => {
      // Error handled silently
    });
  });

  // Check if current user is the owner
  const isOwner = createMemo(() => checkOwnership(list(), currentUser()));

  ErrorLogger.info(`Hook data - itemsCount: ${items().length}, loading: ${loading()}`, 'LIST_DETAIL');

  // Edit form management
  const editForm = useListEditForm();

  // Create actions first (needed by handlers)
  const actions = useListActions({
    listId: params.listId ?? '',
    isOwner,
    onDelete: () => {
      deleteList()
        .then(() => {
          ErrorLogger.info('List deleted successfully, navigating to /lists', 'LIST_DETAIL');
          navigate('/lists');
        })
        .catch(() => {
          // Error handled by deleteList
        });
    },
    onRefetch: refetch
  });

  // Handler helpers
  const handlers = createHandlers({
    deleteList,
    navigate,
    isOwner,
    list,
    editForm,
    updateList,
    actions,
    removeItem
  });

  // Build owner actions conditionally - use createMemo to track isOwner properly
  const ownerProps = createMemo(() => buildOwnerProps(isOwner, handlers, actions));

  // Handler for refresh that returns void (for event handlers)
  const handleRefresh = () => {
    refetch().catch(() => {});
  };

  return (
    <>
      <Suspense fallback={
        <div class="flex justify-center py-12">
          <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500" />
        </div>
      }>
        {/* Owner view: CollectionDetail with edit controls */}
        <Show when={isOwner()}>
          <CollectionDetail
            collection={list}
            items={() => items() as unknown as CollectionItem[]}
            loading={loading}
            error={error}
            collectionType="list"
            backPath="/lists"
            {...ownerProps()}
            onRefetch={handleRefresh}
            viewContext="owner"
          />
        </Show>

        {/* Viewer view: Simple ContentFeed (read-only) */}
        <Show when={!isOwner() && !loading()}>
          <ListViewer
            list={list}
            items={items}
            loading={loading}
            onRefresh={handleRefresh}
          />
        </Show>

        {/* Loading state for viewers (before isOwner is determined) */}
        <Show when={!isOwner() && loading()}>
          <div class="flex justify-center py-12">
            <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500" />
          </div>
        </Show>
      </Suspense>

      {/* Edit modal only shown for owners */}
      <Show when={isOwner()}>
        <ListEditModal
          isOpen={editForm.isEditModalOpen()}
          formData={editForm.editFormData()}
          errors={editForm.editFormErrors()}
          onClose={editForm.closeEditModal}
          onSubmit={() => {
            handlers.submitEdit().catch(() => {});
          }}
          onUpdateField={editForm.updateFormField}
        />
      </Show>
    </>
  );
}

// Export the page component - auth protection handled at root level
export default function ListDetailPage() {
  return <ListDetailPageContent />;
}
