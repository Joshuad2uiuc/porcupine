import { Title } from '@solidjs/meta';

import ResetPasswordForm from '../../../features/auth/ResetPasswordForm';
import { utils } from '../../../shared/styles/tailwind-patterns';

export default function ResetPasswordPage() {
  return (
    <>
      <Title>Reset Password - Porcupine</Title>
      <div class={`min-h-screen flex items-center justify-center ${utils.pageBackground} px-4 sm:px-6 lg:px-8`}>
        <div class="max-w-md w-full space-y-8">
          <ResetPasswordForm />
        </div>
      </div>
    </>
  );
}
