import { Search } from 'lucide-react';

export default function SearchBox({ value, onChange, placeholder, label }) {
  return (
    <div className="search-box grow">
      <Search size={18} />
      <input type="search" placeholder={placeholder} aria-label={label ?? placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
