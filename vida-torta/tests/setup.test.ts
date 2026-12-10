import { describe, expect, it } from "vitest";
import { ENGINE_VERSION } from "@/engine";

describe("setup do projeto", () => {
  it("importa o motor pelo alias @", () => {
    expect(ENGINE_VERSION).toBeGreaterThanOrEqual(1);
  });
});
