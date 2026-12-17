// Page controls under the table, as in Figma:   <  1 … 4 [5] 6 … 187  >
//
// There can be hundreds of pages, so we don't show every number:
// always the first and last page, the current page and its neighbours,
// and "…" for the gaps.
export function getPageNumbers(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1); // [1, 2, ..., totalPages]
  }

  const pages = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  // A gap of exactly one page shows that page's number instead of "…".
  if (start === 3) pages.push(2);
  else if (start > 3) pages.push('...');

  for (let page = start; page <= end; page++) {
    pages.push(page);
  }

  if (end === totalPages - 2) pages.push(totalPages - 1);
  else if (end < totalPages - 2) pages.push('...');

  pages.push(totalPages);
  return pages;
}

function Pagination({ currentPage, totalPages, onPageChange, disabled }) {
  if (totalPages <= 1) return null; // nothing to paginate

  const pages = getPageNumbers(currentPage, totalPages);

  return (
    <nav className="pagination" aria-label="Table pages">
      <button
        type="button"
        className="page-button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={disabled || currentPage === 1}
        aria-label="Previous page"
      >
        ‹
      </button>

      {pages.map((page, index) =>
        page === '...' ? (
          // index is fine as a key here: the "…" items have no id of their own
          <span key={`gap-${index}`} className="page-gap">
            …
          </span>
        ) : (
          <button
            key={page}
            type="button"
            className={page === currentPage ? 'page-button is-current' : 'page-button'}
            onClick={() => onPageChange(page)}
            disabled={disabled}
            aria-current={page === currentPage ? 'page' : undefined}
          >
            {page}
          </button>
        )
      )}

      <button
        type="button"
        className="page-button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={disabled || currentPage === totalPages}
        aria-label="Next page"
      >
        ›
      </button>
    </nav>
  );
}

export default Pagination;
