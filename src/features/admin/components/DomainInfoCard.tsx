import type { Component } from 'solid-js';

import { Card } from '../../../shared/components';
import { utils } from '../../../shared/styles/tailwind-patterns';

export const DomainInfoCard: Component = () => {
  return (
    <Card>
      <div class="p-6">
        <h3 class={`text-lg font-semibold mb-4 ${utils.textPrimary}`}>How Domain Management Works</h3>
        <div class={`space-y-3 text-sm ${utils.textSecondary}`}>
          <p>
            <strong>Allowed Domains:</strong> Only domains registered in the system can be used for content creation.
            This ensures content comes from trusted sources.
          </p>
          <p>
            <strong>Blocked Domains:</strong> Domains marked as blocked are prohibited even if they're registered.
            Use this for domains that should never be allowed (e.g., adult content, malware sites).
          </p>
          <p>
            <strong>Domain Types:</strong> Categorize domains by their purpose.
            Book-related types (Library, Publisher, Book Seller, Book Platform)
            automatically enable book metadata extraction.
          </p>
          <p>
            <strong>Subdomains:</strong> Domain filtering includes subdomains (e.g., registering "example.com"
            also allows "news.example.com").
          </p>
        </div>
      </div>
    </Card>
  );
};
