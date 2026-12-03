import type { IconName } from "../ui/Icon";
import type { Page } from "../../types/navigation";

export const navigationItems: { id: Page; label: string; icon: IconName }[] = [
  { id: "dashboard", label: "Inicio", icon: "grid" },
  { id: "income", label: "Ingresos", icon: "wallet" },
  { id: "statistics", label: "Estadísticas", icon: "chart" },
  { id: "reports", label: "Informes", icon: "file" },
  { id: "settings", label: "Ajustes", icon: "settings" },
];
