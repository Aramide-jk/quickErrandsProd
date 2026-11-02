"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const helmet_1 = require("helmet");
const app_module_1 = require("./app.module");
async function bootstrap() {
    const logger = new common_1.Logger("Bootstrap");
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.use((0, helmet_1.default)());
    app.enableCors({
        origin: process.env.CORS_ORIGIN || "http://localhost:3000",
        credentials: true,
    });
    app.setGlobalPrefix("api/v1");
    const swaggerConfig = new swagger_1.DocumentBuilder()
        .setTitle("QuickErrand Production API")
        .setDescription("Campus Vendor Marketplace & Task Fulfillment Platform API")
        .setVersion("1.0.0")
        .addBearerAuth()
        .build();
    const document = swagger_1.SwaggerModule.createDocument(app, swaggerConfig);
    swagger_1.SwaggerModule.setup("api/docs", app, document);
    const port = process.env.PORT || 4000;
    await app.listen(port);
    logger.log(`QuickErrand API server is running on http://localhost:${port}/api/v1`);
    logger.log(`OpenAPI documentation available on http://localhost:${port}/api/docs`);
}
bootstrap().catch((err) => {
    console.error("Fatal error during bootstrap:", err);
    process.exit(1);
});
//# sourceMappingURL=main.js.map