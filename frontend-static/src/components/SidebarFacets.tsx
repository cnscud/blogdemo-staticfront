import { Link } from 'react-router-dom';
import type { PublicFacetItem } from '../lib/api/site';

interface SidebarFacetsProps {
  title: string;
  items: PublicFacetItem[];
  activeKey?: string;
  basePath: 'category' | 'archive';
  includeAllItem?: boolean;
}

export function SidebarFacets({ title, items, activeKey, basePath, includeAllItem = false }: SidebarFacetsProps) {
  return (
    <section className="sidebar-card">
      <h2>{title}</h2>
      <div className="filter-list">
        {includeAllItem && basePath === 'category' ? (
          <Link className={activeKey ? 'filter-link' : 'filter-link active'} to="/">
            <span className="name">全部分类</span>
          </Link>
        ) : null}
        {items.map((item) => (
          <Link
            key={item.key}
            className={item.key === activeKey ? 'filter-link active' : 'filter-link'}
            to={basePath === 'category' ? `/category/${item.key}` : `/archive/${item.key}`}
          >
            <span className="name">{item.label}</span>
            <span className="count">{item.count}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
