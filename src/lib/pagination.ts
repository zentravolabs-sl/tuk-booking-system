export const ADMIN_PAGE_SIZE = 5;

export interface PaginationMeta {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export function parsePageParam(rawPage?: string | string[] | null): number {
  const value = Array.isArray(rawPage) ? rawPage[0] : rawPage;
  const parsed = Number.parseInt(value ?? "", 10);
  if (!Number.isFinite(parsed) || parsed < 1) return 1;
  return parsed;
}

export function buildPaginationMeta(
  totalCount: number,
  requestedPage: number,
  pageSize: number = ADMIN_PAGE_SIZE
): PaginationMeta & { skip: number } {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const page = Math.min(Math.max(1, requestedPage), totalPages);
  const skip = (page - 1) * pageSize;

  return {
    page,
    pageSize,
    totalCount,
    totalPages,
    skip
  };
}

