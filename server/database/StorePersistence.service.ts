import { Injectable, OnModuleInit } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { events, orders, products, serviceOrders } from "../data/store.js";
import type { Event, Order, Product, ServiceOrder } from "../types.js";
import { OperationalStateEntity } from "./OperationalState.entity.js";

interface OperationalState {
  products: Product[];
  orders: Order[];
  events: Event[];
  serviceOrders: ServiceOrder[];
}

@Injectable()
export class StorePersistenceService implements OnModuleInit {
  constructor(
    @InjectRepository(OperationalStateEntity)
    private readonly repository: Repository<OperationalStateEntity>,
  ) {}

  async onModuleInit(): Promise<void> {
    const savedState = await this.repository.findOneBy({ id: "current" });
    if (savedState) {
      this.hydrate(savedState.data as unknown as OperationalState);
      return;
    }
    await this.save();
  }

  async save(): Promise<void> {
    await this.repository.save({
      id: "current",
      data: this.snapshot() as unknown as Record<string, unknown>,
    });
  }

  private snapshot(): OperationalState {
    return { products, orders, events, serviceOrders };
  }

  private hydrate(state: OperationalState): void {
    products.splice(0, products.length, ...state.products);
    orders.splice(0, orders.length, ...state.orders);
    events.splice(0, events.length, ...state.events);
    serviceOrders.splice(0, serviceOrders.length, ...state.serviceOrders);
  }
}
