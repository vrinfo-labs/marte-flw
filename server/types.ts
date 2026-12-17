export type Platform = "mercadolivre" | "shopee";
export type ProductionStage = "waiting" | "production" | "ready";
export type LogisticsStatus =
  | "not_started"
  | "awaiting_packaging"
  | "packaging"
  | "labeled"
  | "label_created"
  | "ready_to_dispatch"
  | "dispatched"
  | "in_transit"
  | "delivered"
  | "exception";

export interface OrderItem {
  sku: string;
  name: string;
  qty: number;
  unitPrice: number;
}
export interface Product {
  id: string;
  sku: string;
  name: string;
  title: string;
  description: string;
  category: string;
  brand: string;
  condition: string;
  price: number;
  stock: number;
  reservedStock: number;
  leadTime: number;
  barcode: string;
  weight: number;
  width: number;
  height: number;
  length: number;
  images: string[];
  ncm: string;
  cest: string;
  origin: string;
  cfop: string;
  unit: string;
  warranty: string;
  meliCategoryId: string;
  meliListingType: string;
  meliShippingMode: string;
  shopeeCategoryId: string;
  shopeeBrandId: string;
  shopeeCondition: string;
  shopeeLogisticsChannel: string;
  attributes: Record<string, unknown>;
  variations: unknown[];
}
export interface Order {
  id: string;
  externalId: string;
  platform: Platform;
  buyer: string;
  createdAt: string;
  status: string;
  shipping: string;
  shippingStatus: string;
  logisticsStatus?: LogisticsStatus;
  total: number;
  items: OrderItem[];
  customerNote: string;
  serviceOrder: string | null;
  rawPayload?: unknown;
}
export interface ServiceOrder {
  id: string;
  orderId: string;
  platform?: Platform;
  product: string;
  sku: string;
  items?: OrderItem[];
  qty: number;
  buyer: string;
  due: string;
  stage: ProductionStage;
  art?: string;
  size?: string;
  productType?: string;
  supports?: string;
  color?: string;
  priority?: boolean;
  observations?: string;
  references?: string;
  notes: string;
  productionStatus?: ProductionStage;
  packagingStatus?: LogisticsStatus;
}
export interface Event {
  id: number;
  at: string;
  type: string;
  title: string;
  detail: string;
}
export interface SalesSummary {
  sku: string;
  name: string;
  units: number;
  revenue: number;
  orders: number;
}
