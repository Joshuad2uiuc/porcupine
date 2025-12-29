import type { Component } from 'solid-js';

import { utils, cards, shadows, typography } from '../../../shared/styles/tailwind-patterns';

export const ImportInstructions: Component = () => {
  return (
    <div class={`${cards.background} rounded-lg ${shadows.sm} p-6`}>
      <h3 class={`text-lg font-semibold mb-3 ${utils.textPrimary}`}>Supported Formats</h3>
      <div class={`${typography.smallText} space-y-4 ${utils.textSecondary}`}>
        <div>
          <h4 class={`font-medium ${utils.textPrimary} mb-2`}>Supported Sources:</h4>
          <ul class="list-disc list-inside space-y-1">
            <li><strong>Libib:</strong> Book CSV exports with metadata</li>
            <li><strong>Goodreads:</strong> Standard book export format</li>
            <li><strong>Instapaper:</strong> Article CSV exports with folders</li>
            <li><strong>Simple ISBN list:</strong> One ISBN per line</li>
          </ul>
        </div>

        <div>
          <h4 class={`font-medium ${utils.textPrimary} mb-2`}>Simple Format Example:</h4>
          <div class={`p-3 rounded ${cards.background} font-mono text-xs`}>
            ISBN<br/>
            9781234567890<br/>
            978-0-123-45678-9<br/>
            0123456789
          </div>
        </div>

        <div>
          <h4 class={`font-medium ${utils.textPrimary} mb-2`}>Features:</h4>
          <ul class="list-disc list-inside space-y-1">
            <li>Automatic content type detection (books vs articles)</li>
            <li>Smart duplicate detection</li>
            <li>Reading list creation from folders/tags</li>
            <li>Real-time progress tracking</li>
            <li>Google Books API integration for book metadata</li>
            <li>Content status mapping (queued, read, etc.)</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
