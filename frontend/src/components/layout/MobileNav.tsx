import { Icon } from "../ui/Icon";
import { navigationItems } from "./navigationItems";
import type { Page } from "../../types/navigation";

export function MobileNav({ page, onChange }: { page: Page; onChange: (page: Page) => void }) {
  return (
    <nav className="mobile-nav">
      {navigationItems.map((item) => (
        <button key={item.id} onClick={() => onChange(item.id)} className={page === item.id ? "active" : ""}>
          <Icon name={item.icon} /><span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
