import { LoginForm } from '../features/auth';
import { utils } from '../shared/styles/tailwind-patterns';

export default function LoginPage() {
  return (
    <div class={`min-h-screen flex items-center justify-center ${utils.pageBackground} px-4 sm:px-6 lg:px-8`}>
      <div class="max-w-md w-full space-y-8">
        <LoginForm />
      </div>
    </div>
  );
}
