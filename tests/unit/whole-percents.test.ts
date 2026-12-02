import { describe, expect, it } from "vitest";
import { wholePercents } from "@/domain/goals/macro-split";

const sum = (xs: number[]) => xs.reduce((a, v) => a + v, 0);

describe("wholePercents", () => {
  it("fixes shares that round naively to 99", () => {
    // 33.3 / 33.3 / 33.3 rounds to 33 each.
    expect(sum([1, 1, 1].map((v) => Math.round((v * 100) / 3)))).toBe(99);
    const p = wholePercents([1, 1, 1]);
    expect(p).toEqual([34, 33, 33]);
    expect(sum(p)).toBe(100);
  });

  it("fixes shares that round naively to 101", () => {
    // 50.5 / 30.5 / 19 rounds to 51 + 31 + 19 = 101.
    const values = [505, 305, 190];
    expect(sum(values.map((v) => Math.round((v * 100) / 1000)))).toBe(101);
    const p = wholePercents(values);
    expect(sum(p)).toBe(100);
    expect(p).toEqual([51, 30, 19]);
  });

  it("keeps an exact split", () => {
    expect(wholePercents([500, 1000, 500])).toEqual([25, 50, 25]);
  });

  it("gives zeros when nothing was eaten", () => {
    expect(wholePercents([0, 0, 0])).toEqual([0, 0, 0]);
  });

  it("gives 100 to a single non-zero macro", () => {
    expect(wholePercents([0, 240, 0])).toEqual([0, 100, 0]);
  });

  it("treats NaN and negative values as zero", () => {
    expect(wholePercents([Number.NaN, 1, 1])).toEqual([0, 50, 50]);
    expect(wholePercents([-5, 3, 1])).toEqual([0, 75, 25]);
  });
});
