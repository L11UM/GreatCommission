import { describe, expect, it } from "vitest";
import { allSteps, monthsToPayOff, nextStep, stages, supportNeeded } from "@/lib/path";

describe("the path", () => {
  it("gives every step an id of its own", () => {
    expect(new Set(allSteps.map(({ step }) => step.id)).size).toBe(allSteps.length);
  });

  it("starts where the visitor is and skips what is done", () => {
    expect(nextStep(0, [])?.step.id).toBe(stages[0].steps[0].id);
    expect(nextStep(4, [])?.at).toBe(4);
    expect(nextStep(0, stages[0].steps.map((step) => step.id))?.at).toBe(1);
  });

  it("brings back a step that was put off once nothing else is left", () => {
    const last = stages.length - 1;
    const [first, ...rest] = stages[last].steps.map((step) => step.id);
    expect(nextStep(last, [], [first])?.step.id).toBe(rest[0]);
    expect(nextStep(last, rest, [first])?.step.id).toBe(first);
    expect(nextStep(last, [first, ...rest])).toBeNull();
  });
});

describe("the calculators", () => {
  it("works out how long a debt takes, checked month by month", () => {
    for (const [balance, rate, payment] of [[30000, 6, 400], [12000, 4.5, 250], [900, 0, 100], [1000, 12, 1010]]) {
      let left = balance;
      let months = 0;
      while (left > 0.005) {
        left = left * (1 + rate / 1200) - payment;
        months += 1;
      }
      expect(monthsToPayOff(balance, rate, payment)).toBe(months);
    }
  });

  it("says when a payment never catches up", () => {
    expect(monthsToPayOff(30000, 6, 150)).toBeNull();
    expect(monthsToPayOff(30000, 6, 0)).toBeNull();
    expect(monthsToPayOff(0, 6, 100)).toBe(0);
  });

  it("counts the people still needed", () => {
    expect(supportNeeded(4000, 1500, 75)).toEqual({ short: 2500, people: 34 });
    expect(supportNeeded(4000, 4200, 75)).toEqual({ short: 0, people: 0 });
    expect(supportNeeded(4000, 0, 0)).toEqual({ short: 4000, people: null });
  });
});
