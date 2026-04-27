export interface PaginationInput { page?: number; pageSize?: number; }
export interface SortInput { field: string; direction?: 'ASC' | 'DESC'; }

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export const DEFAULT_PAGE = 1;
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

export function paginate<T>(
  rows: T[],
  { page = DEFAULT_PAGE, pageSize = DEFAULT_PAGE_SIZE }: PaginationInput,
): PaginatedResult<T> {
  const size = Math.min(pageSize, MAX_PAGE_SIZE);
  const total = rows.length;
  const totalPages = Math.ceil(total / size);
  const offset = (page - 1) * size;
  return { items: rows.slice(offset, offset + size), total, page, pageSize: size, totalPages };
}

export function buildOrderClause(sort?: SortInput, allowedFields: string[] = []): string {
  if (!sort) return '';
  const field = allowedFields.includes(sort.field) ? sort.field : allowedFields[0];
  if (!field) return '';
  const dir = sort.direction === 'DESC' ? 'DESC' : 'ASC';
  return `ORDER BY ${field} ${dir}`;
}
