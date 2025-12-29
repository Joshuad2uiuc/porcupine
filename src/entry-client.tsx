import './index.css';
// @refresh reload
import { mount, StartClient } from '@solidjs/start/client';

const appElement = document.getElementById('app');
if (appElement) {
  mount(() => <StartClient />, appElement);
} else {
  console.error("App element with ID 'app' not found.");
  // In a production app, you might want to render an error component instead
}

export default () => {};
