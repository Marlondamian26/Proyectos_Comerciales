import { describe, expect, it } from "vitest";
import { formatoMonto } from "@/shared/utils/formato-monto";

describe("formatoMonto", () => {
  it("formats numbers and Decimal values serialized as strings", () => {
    expect(formatoMonto(12.5)).toBe("12.50");
    expect(formatoMonto("12.50")).toBe("12.50");
  });

  it("rejects invalid monetary values", () => {
    expect(() => formatoMonto("no-es-un-monto")).toThrow(TypeError);
  });
});
