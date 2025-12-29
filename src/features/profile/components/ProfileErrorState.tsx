import type { Component } from 'solid-js';

import { status, typography } from '../../../shared/styles/tailwind-patterns';

interface ProfileErrorStateProps {
  error: string;
  onRetry: () => void;
}

const ProfileErrorState: Component<ProfileErrorStateProps> = (props) => {
  const handleRetry = () => {
    props.onRetry();
  };

  return (
    <div class={`${status.error} border px-4 py-3 rounded mb-6`}>
      <p>{props.error}</p>
      <button
        onClick={handleRetry}
        class={`mt-2 px-3 py-1 bg-semantic-error-600 text-white rounded-md ${typography.smallText}`}
      >
        Retry
      </button>
    </div>
  );
};

export default ProfileErrorState;
