import type { LucideIcon } from "lucide-react";
import {
  Activity,
  Boxes,
  BrainCircuit,
  Factory,
  LayoutDashboard,
  ShoppingBag,
  Truck,
} from "lucide-react";

export type PageId =
  | "overview"
  | "intelligence"
  | "orders"
  | "production"
  | "logistics"
  | "products"
  | "integrations";

export interface AppRoute {
  id: PageId;
  path: string;
  label: string;
  icon: LucideIcon;
}

export const appRoutes: AppRoute[] = [
  { id: "overview", path: "/", label: "Visão geral", icon: LayoutDashboard },
  {
    id: "intelligence",
    path: "/inteligencia",
    label: "Inteligência",
    icon: BrainCircuit,
  },
  { id: "orders", path: "/pedidos", label: "Pedidos", icon: ShoppingBag },
  { id: "production", path: "/producao", label: "Produção", icon: Factory },
  { id: "logistics", path: "/logistica", label: "Logística", icon: Truck },
  {
    id: "products",
    path: "/produtos",
    label: "Produtos e estoque",
    icon: Boxes,
  },
  {
    id: "integrations",
    path: "/integracoes",
    label: "Integrações",
    icon: Activity,
  },
];

export const pageForPath = (pathname: string): PageId =>
  appRoutes.find((route) => route.path === pathname)?.id ?? "overview";

export const pathForPage = (page: PageId): string =>
  appRoutes.find((route) => route.id === page)?.path ?? "/";
