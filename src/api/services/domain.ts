// Domain Service
import type { Domain } from '@prisma/client';

import type { CreateDomainInput, UpdateDomainInput } from '../../shared/validation/schemas';
import { BaseApiService } from '../base';

// Domain-specific response types
export interface DomainTypeCheckResponse {
  type: string;
  allowed: boolean;
}

export interface DomainStatusCheckResponse {
  domain: string;
  exists: boolean;
  status?: 'PENDING' | 'APPROVED' | 'DENIED';
  isBlocked: boolean;
  type?: string;
  allowed: boolean;
  message?: string;
}

export class DomainService extends BaseApiService {
  /**
   * Get all domains
   */
  async getAll(): Promise<Domain[]> {
    return this.request('/domains');
  }

  /**
   * Search domains
   */
  async search(query: string, limit: number = 10): Promise<Domain[]> {
    const trimmedQuery = query.trim();
    const params = this.buildQueryString({ ...(trimmedQuery ? { search: trimmedQuery } : {}), limit });
    return this.request(`/domains${params}`);
  }

  /**
   * Create a new domain
   */
  async create(domain: CreateDomainInput): Promise<Domain> {
    return this.request('/domains', {
      method: 'POST',
      body: JSON.stringify(domain)
    });
  }

  /**
   * Update domain
   */
  async update(id: string, updates: UpdateDomainInput): Promise<Domain> {
    return this.request(`/domains/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates)
    });
  }

  /**
   * Delete domain
   */
  async delete(id: string): Promise<void> {
    return this.request(`/domains/${id}`, {
      method: 'DELETE'
    });
  }

  /**
   * Update domain status (for approval workflows)
   */
  async updateStatus(id: string, status: 'PENDING' | 'APPROVED' | 'DENIED'): Promise<Domain> {
    return this.request(`/domains/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
  }

  /**
   * Check domain type
   */
  async checkType(domain: string): Promise<DomainTypeCheckResponse> {
    const params = this.buildQueryString({ domain });
    return this.request(`/domains/check-type${params}`);
  }

  /**
   * Check domain status
   */
  async checkStatus(domain: string): Promise<DomainStatusCheckResponse> {
    const params = this.buildQueryString({ domain });
    return this.request(`/domains/check-status${params}`);
  }
}

