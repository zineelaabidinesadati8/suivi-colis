import { ChevronLeft, ChevronRight } from 'lucide-react';

// Numéros affichés : première, dernière et pages proches de la page courante
function visiblePages(page, pages) {
  const set = new Set([1, pages, page - 1, page, page + 1]);
  const list = [...set].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  return list.flatMap((n, i) => (i > 0 && n - list[i - 1] > 1 ? ['gap' + n, n] : [n]));
}

export default function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  return (
    <nav className="d-flex justify-content-between align-items-center gap-2" aria-label="Pagination">
      <button type="button" className="btn btn-soft btn-sm" disabled={page === 1} onClick={() => onChange(page - 1)}>
        <ChevronLeft size={16} /> Précédent
      </button>
      <div className="d-flex gap-1">
        {visiblePages(page, pages).map((n) => (typeof n === 'string'
          ? <span key={n} className="muted px-1">…</span>
          : (
            <button key={n} type="button" className={`page-num ${page === n ? 'active' : ''}`} onClick={() => onChange(n)}>
              {n}
            </button>
          )))}
      </div>
      <button type="button" className="btn btn-soft btn-sm" disabled={page === pages} onClick={() => onChange(page + 1)}>
        Suivant <ChevronRight size={16} />
      </button>
    </nav>
  );
}
