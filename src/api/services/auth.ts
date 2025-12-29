// Authentication Service
import type { User } from '@prisma/client';

import type { ApiSuccessResponse } from '../../shared/types';
import { BaseApiService } from '../base';

// Auth-specific response types
export interface AuthUserResponse {
  user: User;
}

export interface MagicLinkResponse extends ApiSuccessResponse {
  previewUrl?: string; // Only present in development
}

export interface PasswordResetTokenValidation {
  success: boolean;
  user: {
    email: string;
    name: string;
    handle: string;
  };
}

export interface InvitationDetails {
  email: string;
  role: string;
  expiresAt: string;
}

export interface AcceptInvitationData {
  name: string;
  handle: string;
  password: string;
}

export interface SessionValidation {
  valid: boolean;
  user?: User;
}

export class AuthService extends BaseApiService {
  /**
   * Register a new user
   */
  async register(email: string, password: string, name: string, handle: string): Promise<User> {
    const response = await this.request<AuthUserResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name, handle }),
    });

    return response.user;
  }

  /**
   * Login with email and password
   */
  async login(email: string, password: string): Promise<User> {
    const response = await this.request<AuthUserResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    return response.user;
  }

  /**
   * Logout current user
   */
  async logout(): Promise<void> {
    await this.request('/auth/logout', {
      method: 'POST',
    });
  }

  /**
   * Get current authenticated user
   */
  async getCurrentUser(): Promise<User> {
    const response = await this.request<AuthUserResponse>('/auth/current');
    return response.user;
  }

  /**
   * Send magic link for passwordless authentication
   */
  async sendMagicLink(email: string): Promise<MagicLinkResponse> {
    return this.request('/auth/magic-link', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  /**
   * Send password reset email
   */
  async sendPasswordReset(email: string): Promise<MagicLinkResponse> {
    return this.request('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  /**
   * Validate password reset token
   */
  async validatePasswordResetToken(token: string): Promise<PasswordResetTokenValidation> {
    return this.request(`/auth/reset-password/${token}`);
  }

  /**
   * Reset password with token
   */
  async resetPassword(token: string, password: string): Promise<ApiSuccessResponse> {
    return this.request(`/auth/reset-password/${token}`, {
      method: 'POST',
      body: JSON.stringify({ password }),
    });
  }

  /**
   * Change password for authenticated user
   */
  async changePassword(
    currentPassword: string,
    newPassword: string,
    confirmPassword: string
  ): Promise<ApiSuccessResponse> {
    return this.request('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
    });
  }

  /**
   * Get invitation details by token
   */
  async getInvitationDetails(token: string): Promise<InvitationDetails> {
    return this.request(`/invite/${token}`);
  }

  /**
   * Accept invitation and create account
   */
  async acceptInvitation(token: string, userData: AcceptInvitationData): Promise<ApiSuccessResponse> {
    return this.request(`/invite/${token}`, {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  /**
   * Validate current session
   */
  async validateSession(): Promise<SessionValidation> {
    const user = await this.getCurrentUser();
    return { valid: true, user };
  }
}

