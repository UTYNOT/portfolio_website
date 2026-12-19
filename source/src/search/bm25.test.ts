import { describe, expect, it } from "vitest";
import { Bm25, tokenize } from "./bm25";
import { passages } from "../passages";

describe("tokenize", () => {
  it("drops stop words and plural s", () => {
    expect(tokenize("What sensors did Tony use?")).toEqual(["sensor", "use"]);
  });
});

describe("Bm25 over the site", () => {
  const index = new Bm25(passages);
  it("finds the RAG work for a RAG question", () => {
    expect(index.search("Has he built RAG?").map((h) => h.section).join(" ")).toMatch(/assistant/i);
  });
  it("finds RoboCup for a robot competition question", () => {
    expect(index.search("robot competition placing")[0].section).toMatch(/RoboCup/);
  });
  it("finds the backend for AWS", () => {
    expect(index.search("AWS Docker")[0].section).toMatch(/QTech/);
  });
  it("returns nothing for nonsense", () => {
    expect(index.search("zzzz qqqq")).toHaveLength(0);
  });
});
