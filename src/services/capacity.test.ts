import { describe, expect, it } from "vitest";
import { computeLoadLevel } from "@/services/capacity";

describe("computeLoadLevel", () => {
  it("returns light for under half capacity", () => {
    expect(computeLoadLevel(100, 400)).toBe("light");
  });

  it("returns balanced for a moderate load", () => {
    expect(computeLoadLevel(300, 400)).toBe("balanced");
  });

  it("returns heavy near full capacity", () => {
    expect(computeLoadLevel(380, 400)).toBe("heavy");
  });

  it("returns overloaded past capacity", () => {
    expect(computeLoadLevel(500, 400)).toBe("overloaded");
  });

  it("treats zero capacity as balanced rather than dividing by zero", () => {
    expect(computeLoadLevel(100, 0)).toBe("balanced");
  });
});
