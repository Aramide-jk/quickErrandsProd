"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const app_module_1 = require("./app.module");
async function bootstrapWorker() {
    const logger = new common_1.Logger("WorkerProcess");
    logger.log("Starting QuickErrand Durable Background Worker...");
    const app = await core_1.NestFactory.createApplicationContext(app_module_1.AppModule);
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
//# sourceMappingURL=worker.js.map