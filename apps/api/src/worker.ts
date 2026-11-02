import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { Logger } from "@nestjs/common";
import { AppModule } from "./app.module";

async function bootstrapWorker() {
  const logger = new Logger("WorkerProcess");
  logger.log("Starting QuickErrand Durable Background Worker...");

  const app = await NestFactory.createApplicationContext(AppModule);
  app.enableShutdownHooks();

  logger.log("QuickErrand Background Worker initialized and listening for BullMQ jobs.");

  process.on("SIGTERM", async () => {
    logger.log("Received SIGTERM, closing worker context cleanly...");
    await app.close();
    process.exit(0);
  });
}

bootstrapWorker().catch((err) => {
  console.error("Fatal error during worker bootstrap:", err);
  process.exit(1);
});
