import { AxiosError } from 'axios';

export interface ApiError {
  status: number;
  title: string;
  detail: string;
  errors?: Record<string, string[]>;
}

export function parseApiError(error: unknown): ApiError {
  if (error instanceof AxiosError && error.response?.data) {
    const data = error.response.data;
    return {
      status: data.status ?? error.response.status,
      title: data.title ?? 'Error',
      detail: data.detail ?? 'An unexpected error occurred.',
      errors: data.errors,
    };
  }

  return {
    status: 500,
    title: 'Error',
    detail: error instanceof Error ? error.message : 'An unexpected error occurred.',
  };
}

export function getErrorMessage(error: unknown): string {
  const apiError = parseApiError(error);

  if (apiError.errors) {
    const messages = Object.values(apiError.errors).flat();
    if (messages.length > 0) {
      return messages.join('. ');
    }
  }

  return apiError.detail;
}
