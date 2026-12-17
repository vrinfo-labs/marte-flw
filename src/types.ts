export type {
  LogisticsStatus,
  Order,
  OrderItem,
  Platform,
  Product,
  ProductionStage,
  ServiceOrder,
} from "../server/types";

import type { Order, Product } from "../server/types";

export interface Dashboard {
  metrics: Record<string, number>;
}

export interface OperationalEvent {
  id: number;
  title: string;
  detail: string;
}

export interface Insight {
  id: string;
  page?: string;
  level?: string;
  score: number;
  title: string;
  description: string;
  action: string;
  evidence: string;
}

export interface Intelligence {
  generatedAt: string;
  indices: { risk: number; completion: number };
  summary: {
    openIssues: number;
    completedOS: number;
    totalOS: number;
    growthCount: number;
    gross: number;
  };
  groups: { risks: Insight[]; success: Insight[]; growth: Insight[] };
}

export type ProductDraft = Omit<
  Product,
  | "id"
  | "price"
  | "stock"
  | "reservedStock"
  | "leadTime"
  | "weight"
  | "width"
  | "height"
  | "length"
  | "images"
  | "attributes"
  | "variations"
> & {
  price: string;
  stock: string;
  reservedStock: string;
  leadTime: string;
  weight: string;
  width: string;
  height: string;
  length: string;
  images: string;
  attributes: string;
  variations: string;
};

export interface ServiceOrderDraft {
  art: string;
  size: string;
  qty: number;
  due: string;
  productType: string;
  supports: string;
  color: string;
  priority: boolean;
  observations: string;
  references: string;
}

export type OrderDetail = Order;
