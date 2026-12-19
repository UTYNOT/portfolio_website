import { experience, more, profile, projects, skills } from "./content";
import type { Passage } from "./search/bm25";

// Every passage the "Ask about Tony" box can return, built from the same content the page shows.
export const passages: Passage[] = [
  { id: "about", section: "About", text: `${profile.line} ${profile.sub}` },
  ...projects.flatMap((p) => [
    { id: `${p.id}-hook`, section: p.title, text: `${p.hook} ${p.tag}. ${p.when}. ${p.award ?? ""} Stack: ${p.stack.join(", ")}.` },
    { id: `${p.id}-problem`, section: p.title, text: p.study.problem },
    ...p.study.did.map((d, i) => ({ id: `${p.id}-did-${i}`, section: p.title, text: d })),
    { id: `${p.id}-how`, section: p.title, text: p.study.how },
    { id: `${p.id}-result`, section: p.title, text: p.study.result },
  ]),
  ...more.map((m, i) => ({ id: `more-${i}`, section: m.title, text: `${m.text} ${m.tag}. ${m.stack}.` })),
  ...experience.map((e, i) => ({ id: `exp-${i}`, section: "Experience", text: `${e.what}, ${e.where}, ${e.when}.` })),
  ...skills.map((s) => ({ id: `skills-${s.group}`, section: "Skills", text: `${s.group}: ${s.items.join(", ")}.` })),
];
