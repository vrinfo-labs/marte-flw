import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { OperationalStateEntity } from "./database/OperationalState.entity.js";
import { StorePersistenceService } from "./database/StorePersistence.service.js";

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: "sqljs",
      location: "marte-flow.sqlite",
      autoSave: true,
      synchronize: true,
      entities: [OperationalStateEntity],
    }),
    TypeOrmModule.forFeature([OperationalStateEntity]),
  ],
  providers: [StorePersistenceService],
  exports: [StorePersistenceService],
})
export class AppModule {}
