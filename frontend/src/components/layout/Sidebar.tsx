import { Icon } from "../ui/Icon";
import { navigationItems } from "./navigationItems";
import { Logo } from "./Logo";
import type { Page } from "../../types/navigation";

export function Sidebar({ page, onChange, collapsed, onToggle, onLogout }: {
  page: Page;
  onChange: (page: Page) => void;
  collapsed: boolean;
  onToggle: () => void;
  onLogout: () => void;
}) {
  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      <Logo onClick={() => onChange("dashboard")} />
      <button className="sidebar-toggle" onClick={onToggle} aria-label={collapsed ? "Abrir menú" : "Cerrar menú"}><Icon name="arrow" size={15} /></button>
      <div className="sidebar-rule" />
      <p className="nav-label">MENÚ PRINCIPAL</p>
      <nav>
        {navigationItems.slice(0, 4).map((item) => (
          <button key={item.id} className={page === item.id ? "active" : ""} onClick={() => onChange(item.id)}>
            <Icon name={item.icon} /><span>{item.label === "Inicio" ? "Dashboard" : item.label}</span>
          </button>
        ))}
      </nav>
      <p className="nav-label preference">PREFERENCIAS</p>
      <nav>
        <button className={page === "settings" ? "active" : ""} onClick={() => onChange("settings")}><Icon name="settings" /><span>Configuración</span></button>
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-note"><Icon name="sparkle" size={15} /><span>Beauty is in the details.<br />Un espacio para cuidar de tu negocio.</span></div>
        <button className="sidebar-logout" onClick={onLogout}><Icon name="logout" /><span>Cerrar sesión</span></button>
      </div>
    </aside>
  );
}
