import { describe, it, expect, beforeEach, vi } from "vitest";
import { HttpException, HttpStatus, ArgumentsHost } from "@nestjs/common";
import { GlobalExceptionFilter } from "../src/common/filters/http-exception.filter";

describe("GlobalExceptionFilter", () => {
  let filter: GlobalExceptionFilter;

  beforeEach(() => {
    filter = new GlobalExceptionFilter();
  });

  it("should catch HttpException and format uniform error envelope", () => {
    const status = HttpStatus.BAD_REQUEST;
    const exception = new HttpException(
      {
        code: "INVALID_INPUT",
        message: "Validation failed",
        details: [{ field: "phone", reason: "invalid format" }],
      },
      status,
    );

    const jsonMock = vi.fn();
    const statusMock = vi.fn().mockReturnValue({ json: jsonMock });

    const host = {
      switchToHttp: () => ({
        getResponse: () => ({ status: statusMock }),
        getRequest: () => ({ url: "/api/v1/orders" }),
      }),
    } as unknown as ArgumentsHost;

    filter.catch(exception, host);

    expect(statusMock).toHaveBeenCalledWith(status);
    expect(jsonMock).toHaveBeenCalledWith(
      expect.objectContaining({
        error: expect.objectContaining({
          code: "INVALID_INPUT",
          message: "Validation failed",
          path: "/api/v1/orders",
        }),
      }),
    );
  });
});
