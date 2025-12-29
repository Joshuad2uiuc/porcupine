/**
 * Utility Types for Enhanced Type Safety
 *
 * This file contains utility types that improve type safety and developer experience.
 */

// Utility Types for Better Type Safety
export type NonEmptyArray<T> = [T, ...T[]];

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type DeepRequired<T> = {
  [P in keyof T]-?: T[P] extends object ? DeepRequired<T[P]> : T[P];
};

export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>;

export type Nullable<T> = T | null;

export type Undefinable<T> = T | undefined;

export type Maybe<T> = T | null | undefined;

// String Manipulation Types
export type StringLiteral<T> = T extends string ? (string extends T ? never : T) : never;

export type Split<S extends string, D extends string> = S extends `${infer T}${D}${infer U}`
  ? [T, ...Split<U, D>]
  : [S];

export type Join<T extends readonly string[], D extends string> = T extends readonly [
  infer F extends string,
  ...infer R extends readonly string[]
]
  ? R extends readonly []
    ? F
    : `${F}${D}${Join<R, D>}`
  : '';

// Object Manipulation Types
export type DeepReadonly<T> = {
  readonly [P in keyof T]: T[P] extends object ? DeepReadonly<T[P]> : T[P];
};

export type Mutable<T> = {
  -readonly [P in keyof T]: T[P];
};

export type PickByType<T, U> = Pick<T, {
  [K in keyof T]: T[K] extends U ? K : never;
}[keyof T]>;

export type OmitByType<T, U> = Omit<T, {
  [K in keyof T]: T[K] extends U ? K : never;
}[keyof T]>;

export type NonNullableFields<T> = {
  [P in keyof T]: NonNullable<T[P]>;
};

// Function Types
export type AsyncFunction<TArgs extends readonly unknown[] = [], TReturn = unknown> =
  (...args: TArgs) => Promise<TReturn>;

export type EventHandler<TEvent = Event> = (event: TEvent) => void;

export type Callback<TArgs extends readonly unknown[] = [], TReturn = void> =
  (...args: TArgs) => TReturn;

export type Predicate<T> = (value: T) => boolean;

export type Mapper<TInput, TOutput> = (input: TInput) => TOutput;

export type Reducer<TState, TAction> = (state: TState, action: TAction) => TState;

// Array Types
export type Head<T extends readonly unknown[]> = T extends readonly [infer H, ...unknown[]] ? H : never;

export type Tail<T extends readonly unknown[]> = T extends readonly [unknown, ...infer Rest] ? Rest : [];

export type Length<T extends readonly unknown[]> = T['length'];

export type ArrayElement<T> = T extends ReadonlyArray<infer U> ? U : never;

export type Tuple<T, N extends number> = N extends N
  ? number extends N
    ? T[]
    : TupleOf<T, N, []>
  : never;

type TupleOf<T, N extends number, R extends readonly unknown[]> = R['length'] extends N
  ? R
  : TupleOf<T, N, readonly [T, ...R]>;

// Conditional Types
export type IsEqual<T, U> = T extends U ? (U extends T ? true : false) : false;

export type If<C extends boolean, T, F> = C extends true ? T : F;

export type Not<C extends boolean> = C extends true ? false : true;

export type And<A extends boolean, B extends boolean> = A extends true
  ? (B extends true ? true : false)
  : false;

export type Or<A extends boolean, B extends boolean> = A extends true
  ? true
  : (B extends true ? true : false);

// Brand Types for Type Safety
export type Brand<T, B> = T & { __brand: B };

export type Email = Brand<string, 'Email'>;
export type URL = Brand<string, 'URL'>;
export type UserId = Brand<string, 'UserId'>;
export type ContentId = Brand<string, 'ContentId'>;
export type Timestamp = Brand<number, 'Timestamp'>;
export type UUID = Brand<string, 'UUID'>;

// Result Types for Error Handling
export type Result<T, E = Error> =
  | { success: true; data: T; error?: never }
  | { success: false; data?: never; error: E };

export type AsyncResult<T, E = Error> = Promise<Result<T, E>>;

// Validation Types
export interface ValidationRule<T> {
  name: string;
  message: string;
  validator: (value: T) => boolean;
}

export type ValidationRules<T> = {
  [K in keyof T]?: Array<ValidationRule<T[K]>>;
};

export type ValidationErrors<T> = {
  [K in keyof T]?: string[];
};

// API Response Types
export type ApiResult<T> = Result<T, ApiError>;

export interface PaginatedData<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// Type-safe Environment Variables
export interface EnvironmentVariables {
  NODE_ENV: 'development' | 'production' | 'test';
  DATABASE_URL: string;
  RESEND_API_KEY?: string;
  FROM_EMAIL?: string;
  APP_URL?: string;
  APP_NAME?: string;
  EMAIL_DEV_PREVIEW?: string;
  BOOTSTRAP_ADMIN_EMAIL?: Email;
  BOOTSTRAP_ADMIN_PASSWORD?: string;
  BOOTSTRAP_ADMIN_NAME?: string;
  BOOTSTRAP_ADMIN_HANDLE?: string;
  GOOGLE_BOOKS_API_KEY?: string;
  GOOGLE_OAUTH_CLIENT_ID?: string;
  GOOGLE_OAUTH_CLIENT_SECRET?: string;
}

// Event System Types
export interface EventMap {
  [eventName: string]: (...args: unknown[]) => void;
}

export type EventNames<T extends EventMap> = keyof T;

export type EventListener<T extends EventMap, K extends EventNames<T>> = T[K];

// Component Props Types
export type ComponentProps<T extends (...args: never[]) => unknown> = Parameters<T>[0];

export type PropsWithChildren<P = {}> = P & { children?: unknown };

// DOM Element Props Type - using unknown for framework-agnostic typing
// In practice, use framework-specific types (React.HTMLProps, JSX.IntrinsicElements, etc.)
export type ElementProps = Record<string, unknown>;

// Route Types
export type RouteParams<T extends string> = T extends `${infer _Start}:${infer Param}/${infer Rest}`
  ? { [K in Param]: string } & RouteParams<Rest>
  : T extends `${infer _Start}:${infer Param}`
  ? { [K in Param]: string }
  : {};

// Database Types
export interface DatabaseRecord {
  id: string;
  createdAt: Date;
  updatedAt?: Date;
}

export type CreateInput<T extends DatabaseRecord> = Omit<T, 'id' | 'createdAt' | 'updatedAt'>;

export type UpdateInput<T extends DatabaseRecord> = Partial<Omit<T, 'id' | 'createdAt'>> & {
  id: string;
};

// Import dependent types
import type { ApiError } from './api';
