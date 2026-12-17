import "reflect-metadata";
import type { NextFunction, Request, Response } from "express";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.js";
import { StorePersistenceService } from "./database/StorePersistence.service.js";
import legacyApi from "./legacy-api.js";

export async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ["error", "warn"],
  });
  const persistence = app.get(StorePersistenceService);

  app.use(legacyApi);

  const port = Number(process.env.PORT || 3333);
  await app.listen(port);
  return app;
}

if (!process.env.VERCEL) {
  void bootstrap();
}
