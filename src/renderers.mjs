// Every README image: name -> (theme, ctx) => svg. Each is written as assets/<name>-light.svg and -dark.svg.
import { renderHeader } from "./render/header.mjs";
import { renderActivity } from "./render/activity.mjs";
import { renderCard } from "./render/work-cards.mjs";
import { renderStack } from "./render/stack.mjs";

export const RENDERERS = {
  header: t => renderHeader(t),
  activity: (t, ctx) => renderActivity(t, ctx.days),
  seo: t => renderCard(t, "seo"),
  "work-delivery": t => renderCard(t, "delivery"),
  "work-trade": t => renderCard(t, "trade"),
  "work-ai": t => renderCard(t, "ai"),
  "work-schools": t => renderCard(t, "schools"),
  "work-towing": t => renderCard(t, "towing"),
  stack: t => renderStack(t),
};
