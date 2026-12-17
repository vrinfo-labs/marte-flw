import { Column, Entity, PrimaryColumn } from "typeorm";

@Entity({ name: "operational_state" })
export class OperationalStateEntity {
  @PrimaryColumn({ default: "current" })
  id!: string;

  @Column({ type: "simple-json" })
  data!: Record<string, unknown>;
}
