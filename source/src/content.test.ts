import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { areas, more, projects } from "./content";

describe("content", () => {
  it("gives every project a unique id and number", () => {
    expect(new Set(projects.map((p) => p.id)).size).toBe(projects.length);
    expect(new Set(projects.map((p) => p.number)).size).toBe(projects.length);
  });

  it("puts every project and smaller project in a known area", () => {
    const ids = areas.map((a) => a.id);
    for (const p of [...projects, ...more]) expect(ids).toContain(p.area);
  });

  it("fills in the text each project page needs", () => {
    for (const p of projects) {
      expect(p.title.length).toBeGreaterThan(3);
      expect(p.hook.length).toBeGreaterThan(10);
      expect(p.study.did.length).toBeGreaterThan(0);
      expect(p.study.result.length).toBeGreaterThan(10);
    }
  });

  it("points only at pictures that exist", () => {
    const srcs = [...projects.flatMap((p) => p.figures?.map((f) => f.src) ?? []), ...more.flatMap((m) => m.images ?? [])];
    for (const src of srcs) expect(existsSync(`public/${src}`), src).toBe(true);
  });
});
