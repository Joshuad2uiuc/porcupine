/**
 * Optimistic Update Utility Test Suite
 *
 * ESLint Disables:
 * - max-lines-per-function: Test suites contain many test cases in describe blocks
 */

/**
 * Unit Tests: Optimistic Update Utility
 *
 * Purpose: Test the performOptimisticUpdate function for proper execution flow,
 *          error handling, rollback, and callback execution
 * Testing Level: Unit (isolated function tests)
 * Duration: < 1 second
 */

import { describe, test, expect, vi } from 'vitest';

import {
  performOptimisticUpdate,
  toActionResult,
  type OptimisticUpdateResult,
} from '../../../../src/shared/utils/optimisticUpdate';

// ============================================================================
// TEST UTILITIES
// ============================================================================

/**
 * Create a mock API call that resolves with a given value after optional delay
 */
function createSuccessfulApiCall<T>(value: T, delay = 0): () => Promise<T> {
  return () => new Promise((resolve) => {
    if (delay > 0) {
      setTimeout(() => resolve(value), delay);
    } else {
      resolve(value);
    }
  });
}

/**
 * Create a mock API call that rejects with a given error after optional delay
 */
function createFailingApiCall(error: Error, delay = 0): () => Promise<never> {
  return () => new Promise((_, reject) => {
    if (delay > 0) {
      setTimeout(() => reject(error), delay);
    } else {
      reject(error);
    }
  });
}

// ============================================================================
// performOptimisticUpdate TESTS
// ============================================================================

describe('performOptimisticUpdate', () => {
  // ============================================================================
  // SUCCESS FLOW TESTS
  // ============================================================================

  describe('success flow', () => {
    test('calls optimisticUpdate before API call', async() => {
      const callOrder: string[] = [];

      const optimisticUpdate = vi.fn(() => {
        callOrder.push('optimisticUpdate');
      });

      const apiCall = vi.fn(() => {
        callOrder.push('apiCall');
        return Promise.resolve('result');
      });

      await performOptimisticUpdate({
        optimisticUpdate,
        apiCall,
      });

      expect(callOrder).toEqual(['optimisticUpdate', 'apiCall']);
    });

    test('returns success with result on successful API call', async() => {
      const result = await performOptimisticUpdate({
        optimisticUpdate: vi.fn(),
        apiCall: createSuccessfulApiCall({ id: '123', name: 'test' }),
      });

      expect(result.success).toBe(true);
      expect(result.result).toEqual({ id: '123', name: 'test' });
    });

    test('calls onSuccess with API result', async() => {
      const onSuccess = vi.fn();
      const apiResult = { id: '123', data: 'test data' };

      await performOptimisticUpdate({
        optimisticUpdate: vi.fn(),
        apiCall: createSuccessfulApiCall(apiResult),
        onSuccess,
      });

      expect(onSuccess).toHaveBeenCalledWith(apiResult);
      expect(onSuccess).toHaveBeenCalledTimes(1);
    });

    test('awaits async onSuccess handler', async() => {
      const callOrder: string[] = [];

      const onSuccess = vi.fn(async() => {
        await new Promise((resolve) => setTimeout(resolve, 10));
        callOrder.push('onSuccess');
      });

      const onFinally = vi.fn(() => {
        callOrder.push('onFinally');
      });

      await performOptimisticUpdate({
        optimisticUpdate: vi.fn(),
        apiCall: createSuccessfulApiCall('result'),
        onSuccess,
        onFinally,
      });

      // onSuccess should complete before onFinally
      expect(callOrder).toEqual(['onSuccess', 'onFinally']);
    });

    test('calls onFinally after successful API call', async() => {
      const onFinally = vi.fn();

      await performOptimisticUpdate({
        optimisticUpdate: vi.fn(),
        apiCall: createSuccessfulApiCall('result'),
        onFinally,
      });

      expect(onFinally).toHaveBeenCalledTimes(1);
    });

    test('does not call onError on success', async() => {
      const onError = vi.fn();

      await performOptimisticUpdate({
        optimisticUpdate: vi.fn(),
        apiCall: createSuccessfulApiCall('result'),
        onError,
      });

      expect(onError).not.toHaveBeenCalled();
    });
  });

  // ============================================================================
  // ERROR FLOW TESTS
  // ============================================================================

  describe('error flow', () => {
    test('returns success: false on API failure', async() => {
      const result = await performOptimisticUpdate({
        optimisticUpdate: vi.fn(),
        apiCall: createFailingApiCall(new Error('API error')),
      });

      expect(result.success).toBe(false);
      expect(result.result).toBeUndefined();
    });

    test('calls onError on API failure with error', async() => {
      const onError = vi.fn();
      const testError = new Error('API error');

      await performOptimisticUpdate({
        optimisticUpdate: vi.fn(),
        apiCall: createFailingApiCall(testError),
        onError,
      });

      expect(onError).toHaveBeenCalledTimes(1);
      expect(onError).toHaveBeenCalledWith(testError);
    });

    test('calls onFinally after API failure', async() => {
      const onFinally = vi.fn();

      await performOptimisticUpdate({
        optimisticUpdate: vi.fn(),
        apiCall: createFailingApiCall(new Error('API error')),
        onFinally,
      });

      expect(onFinally).toHaveBeenCalledTimes(1);
    });

    test('does not call onSuccess on failure', async() => {
      const onSuccess = vi.fn();

      await performOptimisticUpdate({
        optimisticUpdate: vi.fn(),
        apiCall: createFailingApiCall(new Error('API error')),
        onSuccess,
      });

      expect(onSuccess).not.toHaveBeenCalled();
    });

    test('optimisticUpdate is called even when API will fail', async() => {
      const optimisticUpdate = vi.fn();

      await performOptimisticUpdate({
        optimisticUpdate,
        apiCall: createFailingApiCall(new Error('API error')),
      });

      expect(optimisticUpdate).toHaveBeenCalledTimes(1);
    });
  });

  // ============================================================================
  // ROLLBACK PATTERN TESTS
  // ============================================================================

  describe('rollback pattern', () => {
    test('enables rollback via onError callback', async() => {
      // Simulating a queue toggle with rollback
      let queueState = false;

      await performOptimisticUpdate({
        optimisticUpdate: () => {
          queueState = true; // Optimistically set to true
        },
        apiCall: createFailingApiCall(new Error('API error')),
        onError: () => {
          queueState = false; // Rollback to original state
        },
      });

      expect(queueState).toBe(false); // Should be rolled back
    });

    test('provides error context to onError callback for logging', async() => {
      const errorMessages: string[] = [];
      const testError = new Error('Network timeout');

      await performOptimisticUpdate({
        optimisticUpdate: vi.fn(),
        apiCall: createFailingApiCall(testError),
        onError: (error) => {
          // Simulate logging the error for debugging
          if (error instanceof Error) {
            errorMessages.push(error.message);
          }
        },
      });

      expect(errorMessages).toEqual(['Network timeout']);
    });

    test('handles non-Error objects thrown by API', async() => {
      const caughtErrors: unknown[] = [];

      await performOptimisticUpdate({
        optimisticUpdate: vi.fn(),
        apiCall: () => Promise.reject({ code: 'NETWORK_ERROR', status: 500 }),
        onError: (error) => {
          caughtErrors.push(error);
        },
      });

      expect(caughtErrors).toHaveLength(1);
      expect(caughtErrors[0]).toEqual({ code: 'NETWORK_ERROR', status: 500 });
    });

    test('state remains updated on success (no rollback needed)', async() => {
      let queueState = false;

      await performOptimisticUpdate({
        optimisticUpdate: () => {
          queueState = true;
        },
        apiCall: createSuccessfulApiCall('success'),
        onError: () => {
          queueState = false;
        },
      });

      expect(queueState).toBe(true); // Should remain updated
    });
  });

  // ============================================================================
  // CALLBACK EXECUTION ORDER TESTS
  // ============================================================================

  describe('callback execution order', () => {
    test('executes callbacks in correct order on success', async() => {
      const callOrder: string[] = [];

      await performOptimisticUpdate({
        optimisticUpdate: () => callOrder.push('optimisticUpdate'),
        apiCall: () => {
          callOrder.push('apiCall');
          return Promise.resolve('result');
        },
        onSuccess: () => { callOrder.push('onSuccess'); },
        onFinally: () => callOrder.push('onFinally'),
      });

      expect(callOrder).toEqual([
        'optimisticUpdate',
        'apiCall',
        'onSuccess',
        'onFinally'
      ]);
    });

    test('executes callbacks in correct order on failure', async() => {
      const callOrder: string[] = [];

      await performOptimisticUpdate({
        optimisticUpdate: () => callOrder.push('optimisticUpdate'),
        apiCall: () => {
          callOrder.push('apiCall');
          return Promise.reject(new Error('error'));
        },
        onError: () => callOrder.push('onError'),
        onFinally: () => callOrder.push('onFinally'),
      });

      expect(callOrder).toEqual([
        'optimisticUpdate',
        'apiCall',
        'onError',
        'onFinally'
      ]);
    });
  });

  // ============================================================================
  // EDGE CASES
  // ============================================================================

  describe('edge cases', () => {
    test('handles missing optional callbacks', async() => {
      // Should not throw when optional callbacks are not provided
      const result = await performOptimisticUpdate({
        optimisticUpdate: vi.fn(),
        apiCall: createSuccessfulApiCall('result'),
      });

      expect(result.success).toBe(true);
    });

    test('handles missing optional callbacks on failure', async() => {
      // Should not throw when optional callbacks are not provided
      const result = await performOptimisticUpdate({
        optimisticUpdate: vi.fn(),
        apiCall: createFailingApiCall(new Error('error')),
      });

      expect(result.success).toBe(false);
    });

    test('handles API returning undefined', async() => {
      const result = await performOptimisticUpdate({
        optimisticUpdate: vi.fn(),
        apiCall: () => Promise.resolve(undefined),
      });

      expect(result.success).toBe(true);
      expect(result.result).toBeUndefined();
    });

    test('handles API returning null', async() => {
      const result = await performOptimisticUpdate({
        optimisticUpdate: vi.fn(),
        apiCall: () => Promise.resolve(null),
      });

      expect(result.success).toBe(true);
      expect(result.result).toBeNull();
    });

    test('handles synchronous optimisticUpdate', async() => {
      let called = false;

      const result = await performOptimisticUpdate({
        optimisticUpdate: () => { called = true; },
        apiCall: createSuccessfulApiCall('result'),
      });

      expect(called).toBe(true);
      expect(result.success).toBe(true);
    });
  });

  // ============================================================================
  // TYPE PRESERVATION TESTS
  // ============================================================================

  describe('type preservation', () => {
    test('preserves complex result types', async() => {
      interface ComplexResult {
        id: string;
        nested: {
          items: string[];
          count: number;
        };
      }

      const complexData: ComplexResult = {
        id: '123',
        nested: {
          items: ['a', 'b', 'c'],
          count: 3
        }
      };

      const result = await performOptimisticUpdate<ComplexResult>({
        optimisticUpdate: vi.fn(),
        apiCall: createSuccessfulApiCall(complexData),
      });

      expect(result.success).toBe(true);
      expect(result.result).toEqual(complexData);
      expect(result.result?.nested.items).toHaveLength(3);
    });

    test('preserves array result types', async() => {
      const arrayResult = [1, 2, 3, 4, 5];

      const result = await performOptimisticUpdate<number[]>({
        optimisticUpdate: vi.fn(),
        apiCall: createSuccessfulApiCall(arrayResult),
      });

      expect(result.success).toBe(true);
      expect(result.result).toEqual(arrayResult);
    });
  });
});

// ============================================================================
// toActionResult TESTS
// ============================================================================

describe('toActionResult', () => {
  test('returns success result with success message', () => {
    const optimisticResult: OptimisticUpdateResult<string> = {
      success: true,
      result: 'data'
    };

    const actionResult = toActionResult(
      optimisticResult,
      'Item added successfully',
      'Failed to add item'
    );

    expect(actionResult).toEqual({
      success: true,
      message: 'Item added successfully'
    });
  });

  test('returns failure result with error message', () => {
    const optimisticResult: OptimisticUpdateResult<string> = {
      success: false
    };

    const actionResult = toActionResult(
      optimisticResult,
      'Item added successfully',
      'Failed to add item'
    );

    expect(actionResult).toEqual({
      success: false,
      message: 'Failed to add item'
    });
  });

  test('ignores result value when creating action result', () => {
    const optimisticResult: OptimisticUpdateResult<{ id: string }> = {
      success: true,
      result: { id: '123' }
    };

    const actionResult = toActionResult(
      optimisticResult,
      'Success',
      'Failure'
    );

    // The actual result data is not included in ActionResult
    expect(actionResult).toEqual({
      success: true,
      message: 'Success'
    });
    expect(actionResult).not.toHaveProperty('result');
  });

  test('handles result with undefined result property', () => {
    const optimisticResult: OptimisticUpdateResult<undefined> = {
      success: true,
      result: undefined
    };

    const actionResult = toActionResult(
      optimisticResult,
      'Operation completed',
      'Operation failed'
    );

    expect(actionResult).toEqual({
      success: true,
      message: 'Operation completed'
    });
  });
});
