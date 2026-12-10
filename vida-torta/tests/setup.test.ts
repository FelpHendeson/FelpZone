import { describe, expect, it } from "vitest";
import { ENGINE_VERSION } from "@/engine";

describe("setup do M0", () => {
  it("importa o motor pelo alias @", () => {
    expect(ENGINE_VERSION).toBe(0);
  });
});
