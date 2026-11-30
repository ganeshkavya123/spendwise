import type { DatabaseError } from 'pg';
import { ApiError } from './ApiError';

function asDatabaseError(error: unknown): DatabaseError | null {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    return error as DatabaseError;
  }
  return null;
}

export function rethrowDatabaseError(error: unknown, duplicateMessage = 'This record already exists'): never {
  const dbError = asDatabaseError(error);
  if (dbError?.code === '23505') {
    if (dbError.constraint === 'categories_name_type_unique') {
      throw new ApiError(409, 'A category with this name already exists');
    }
    if (
      dbError.constraint === 'budgets_overall_month_unique' ||
      dbError.constraint === 'budgets_category_month_unique'
    ) {
      throw new ApiError(409, 'A budget already exists for this month');
    }
    throw new ApiError(409, duplicateMessage);
  }
  if (dbError?.code === '23503') {
    throw new ApiError(409, 'This record is still in use');
  }
  if (dbError?.code === '23514') {
    throw new ApiError(400, 'The submitted values are not allowed');
  }
  throw error;
}
