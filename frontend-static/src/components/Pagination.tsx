interface PaginationProps {
  page: number;
  hasPrevious: boolean;
  hasNext: boolean;
}

export function Pagination({ page, hasPrevious, hasNext }: PaginationProps) {
  return (
    <div className="pagination-card">
      <button className={hasPrevious ? 'pager-btn' : 'pager-btn disabled'} disabled={!hasPrevious}>上一页</button>
      <span className="pager-info">第 {page} 页</span>
      <button className={hasNext ? 'pager-btn' : 'pager-btn disabled'} disabled={!hasNext}>下一页</button>
    </div>
  );
}
