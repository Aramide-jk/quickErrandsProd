import { ExceptionFilter, ArgumentsHost } from "@nestjs/common";
export interface ErrorResponseEnvelope {
    error: {
        code: string;
        message: string;
        details?: unknown;
        path: string;
        timestamp: string;
    };
}
export declare class GlobalExceptionFilter implements ExceptionFilter {
    private readonly logger;
    catch(exception: unknown, host: ArgumentsHost): void;
    private statusToCode;
}
