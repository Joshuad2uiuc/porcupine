import type { Domain } from '@prisma/client';
import type { Component } from 'solid-js';

import { Button, Input, Card } from '../../../shared/components';
import { utils, typography } from '../../../shared/styles/tailwind-patterns';

interface AddDomainFormProps {
  newDomainName: () => string;
  setNewDomainName: (value: string) => void;
  newDomainType: () => Domain['type'];
  setNewDomainType: (value: Domain['type']) => void;
  onAdd: () => void;
  loading: boolean;
}

export const AddDomainForm: Component<AddDomainFormProps> = (props) => {
  return (
    <Card>
      <div class="p-6">
        <h3 class={`text-lg font-semibold mb-4 ${utils.textPrimary}`}>Add New Domain</h3>

        <div class="flex gap-3 items-end">
          <div class="flex-1">
            <Input
              id="domain-name-input"
              label="Domain Name"
              type="text"
              placeholder="Enter domain (e.g., nytimes.com)"
              value={props.newDomainName()}
              onInput={(e) => props.setNewDomainName(e.currentTarget.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  props.onAdd();
                }
              }}
              fullWidth
            />
          </div>
          <div class="w-48">
            <div class={`block ${typography.smallText} font-medium ${utils.textSecondary} mb-1`}>
              Type
            </div>
            <select
              aria-label="Domain type"
              id="domain-type-select"
              value={props.newDomainType()}
              onChange={(e) => props.setNewDomainType(e.currentTarget.value as Domain['type'])}
              class={`w-full px-3 py-2 border rounded-md ${utils.pageBackground} ${utils.borderStrong} ${utils.textPrimary}`}
            >
              <option value="GENERAL">General</option>
              <option value="ACADEMIC">Academic</option>
              <option value="LIBRARY">Library</option>
              <option value="PUBLISHER">Publisher</option>
              <option value="BOOK_PLATFORM">Book Platform</option>
              <option value="BOOK_SELLER">Book Seller</option>
            </select>
          </div>
          <Button
            onClick={props.onAdd}
            disabled={!props.newDomainName().trim() || props.loading}
            variant="primary"
          >
            Add Domain
          </Button>
        </div>

        <p class={`text-xs ${utils.textTertiary} mt-2`}>
          Domain names are automatically normalized (www. prefix removed, converted to lowercase)
        </p>
      </div>
    </Card>
  );
};
