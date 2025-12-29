/**
 * Validation Schemas - Legacy Export
 *
 * This file re-exports all schemas from the organized structure.
 * Kept for backward compatibility with existing imports.
 *
 * New code should import from specific domain files:
 * import { loginSchema } from '~/shared/validation/schemas/auth.schemas'
 *
 * Or from the index:
 * import { loginSchema } from '~/shared/validation/schemas'
 */

export * from './schemas/auth.schemas';
export * from './schemas/content.schemas';
export * from './schemas/post.schemas';
export * from './schemas/queue.schemas';
export * from './schemas/library.schemas';
export * from './schemas/list.schemas';
export * from './schemas/domain.schemas';
export * from './schemas/user.schemas';
export * from './schemas/common.schemas';
