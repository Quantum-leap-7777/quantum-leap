import { describe, expect, it } from "vitest";
import {
  WALKTHROUGH_STEPS,
  nextStep,
  parseStoredStep,
  parseStoredVerdict,
  previousStep,
  stepTitle,
} from "./walkthrough";

describe("walkthrough steps", () => {
  it("has seven steps, ending with a friendly close", () => {
    expect(WALKTHROUGH_STEPS).toHaveLength(7);
    expect(WALKTHROUGH_STEPS.map((step) => step.id)).toEqual([
      "happening",
      "address",
      "check",
      "means",
      "now",
      "later",
      "done",
    ]);
    expect(WALKTHROUGH_STEPS[6].title).toBe("You did it");
  });

  it("moves forward and back without leaving the guide", () => {
    expect(nextStep(1)).toBe(2);
    expect(nextStep(6)).toBe(7);
    expect(nextStep(7)).toBe(7);
    expect(previousStep(1)).toBe(1);
    expect(previousStep(4)).toBe(3);
  });

  it("restores a saved step and ignores junk", () => {
    expect(parseStoredStep(null)).toBe(1);
    expect(parseStoredStep("3")).toBe(3);
    expect(parseStoredStep("7")).toBe(7);
    expect(parseStoredStep("0")).toBe(1);
    expect(parseStoredStep("8")).toBe(1);
    expect(parseStoredStep("2.5")).toBe(1);
    expect(parseStoredStep("abc")).toBe(1);
    expect(parseStoredStep("")).toBe(1);
  });

  it("remembers only a real verdict kind", () => {
    expect(parseStoredVerdict(null)).toBeNull();
    expect(parseStoredVerdict("fresh")).toBe("fresh");
    expect(parseStoredVerdict("exposed-eoa")).toBe("exposed-eoa");
    expect(parseStoredVerdict("contract")).toBe("contract");
    expect(parseStoredVerdict("safe")).toBeNull();
    expect(parseStoredVerdict("")).toBeNull();
  });

  it("names the step a person would land on", () => {
    expect(stepTitle(1)).toBe("What's happening");
    expect(stepTitle(3)).toBe("Check it");
    expect(stepTitle(99)).toBe("What's happening");
  });
});
