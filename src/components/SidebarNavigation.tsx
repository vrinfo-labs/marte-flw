import type { PageId } from "../routes";
import { appRoutes } from "../routes";

interface SidebarNavigationProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
}

export function SidebarNavigation({
  activePage,
  onNavigate,
}: SidebarNavigationProps) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <b>M</b>
        <span>
          MARTE FLOW<small>OPERATIONS CENTER</small>
        </span>
      </div>
      <p className="nav-label">OPERAÇÃO</p>
      {appRoutes.map(({ id, label, icon: Icon }) => (
        <button
          className={activePage === id ? "active" : ""}
          onClick={() => onNavigate(id)}
          key={id}
        >
          <Icon size={17} />
          {label}
        </button>
      ))}
      <div className="side-foot">
        MARTE PAINÉIS
        <br />
        <small>Ambiente demonstrativo</small>
      </div>
    </aside>
  );
}
