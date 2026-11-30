import { useEffect, useState } from 'react';
import Pagination from '../common/Pagination.jsx';
import { useSettings } from '../../hooks/useSettings.js';

// Tableau réutilisable : pagination incluse, affichage en cartes sur mobile.
// columns : [{ key, label, render?(row) }] ; resetKey : change => retour à la page 1
export default function DataTable({ columns, rows, rowKey, resetKey, empty = 'Aucun résultat.', perPage }) {
  const { settings } = useSettings();
  const size = perPage ?? settings.parPage;
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [resetKey]);

  const pages = Math.max(1, Math.ceil(rows.length / size));
  const current = Math.min(page, pages);
  const visible = rows.slice((current - 1) * size, current * size);

  return (
    <>
      <div className="panel p-0 table-scroll">
        <table className="table history-table data-table mb-0">
          <thead>
            <tr>{columns.map((c) => <th key={c.key}>{c.label}</th>)}</tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr key={rowKey(row)}>
                {columns.map((c) => (
                  <td key={c.key} data-label={c.label}>{c.render ? c.render(row) : row[c.key]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="muted text-center my-3">{empty}</p>}
      </div>
      <div className="table-foot">
        <span className="overline mb-0">{rows.length} résultat(s)</span>
        <Pagination page={current} pages={pages} onChange={setPage} />
      </div>
    </>
  );
}
