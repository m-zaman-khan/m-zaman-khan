// Every README image: name -> (theme, ctx) => svg. Each is written as assets/<name>-light.svg and -dark.svg.
import { renderHeader } from "./render/header.mjs";
import { renderActivity } from "./render/activity.mjs";
import { CARDS } from "./render/cards.mjs";
import { renderStack } from "./render/stack.mjs";

export const RENDERERS = {
  header: t => renderHeader(t),
  activity: (t, ctx) => renderActivity(t, ctx.days),
  seo: t => CARDS.seo(t),
  "work-delivery": t => CARDS.delivery(t),
  "work-trade": t => CARDS.crm(t),
  "work-ai": t => CARDS.ai(t),
  "work-schools": t => CARDS.schools(t),
  "work-towing": t => CARDS.towing(t),
  stack: t => renderStack(t),
};
