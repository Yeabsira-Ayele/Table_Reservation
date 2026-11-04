import { describe, expect, it } from 'vitest';
import { ApiError, humanizeApiError } from './api';

describe('API error messages', () => {
  it.each([
    [400, 'Check the submitted information and try again.'],
    [401, 'Your session has expired. Please sign in again.'],
    [403, "You don't have permission to do that."],
    [404, 'The requested record could not be found.'],
    [409, 'This change conflicts with existing data.'],
    [413, 'The uploaded file is too large. Choose an image under 5 MB.'],
    [503, 'The service is temporarily unavailable. Please try again shortly.'],
  ])('maps HTTP %s to a useful message', (status, expected) => {
    expect(humanizeApiError(new ApiError(status, ''))).toBe(expected);
  });

  it('includes the Retry-After value for rate limits', () => {
    expect(humanizeApiError(new ApiError(429, '', { retryAfter: 12 })))
      .toBe('Too many requests. Try again in 12 seconds.');
  });

  it('preserves a useful backend validation message', () => {
    expect(humanizeApiError(new ApiError(400, 'Name is required'))).toBe('Name is required');
  });
});
