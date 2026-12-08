// Every README image: name -> (theme, ctx) => svg. Each is written as assets/<name>-light.svg and -dark.svg.
import { renderHeader } from "./render/header.mjs";
import { renderActivity } from "./render/activity.mjs";
import { CARDS } from "./render/cards.mjs";
import { renderStack } from "./render/stack.mjs";

export const RENDERERS = {
  header: t => renderHeader(t, "wide"),
  "header-m": t => renderHeader(t, "narrow"),
  activity: (t, ctx) => renderActivity(t, ctx.days, "wide"),
  "activity-m": (t, ctx) => renderActivity(t, ctx.days, "narrow"),
  seo: t => CARDS.seo(t, "wide"),
  "seo-m": t => CARDS.seo(t, "narrow"),
  "work-delivery": t => CARDS.delivery(t, "wide"),
  "work-delivery-m": t => CARDS.delivery(t, "narrow"),
  "work-trade": t => CARDS.crm(t, "wide"),
  "work-trade-m": t => CARDS.crm(t, "narrow"),
  "work-ai": t => CARDS.ai(t, "wide"),
  "work-ai-m": t => CARDS.ai(t, "narrow"),
  "work-schools": t => CARDS.schools(t, "wide"),
  "work-schools-m": t => CARDS.schools(t, "narrow"),
  "work-towing": t => CARDS.towing(t, "wide"),
  "work-towing-m": t => CARDS.towing(t, "narrow"),
  stack: t => renderStack(t, "wide"),
  "stack-m": t => renderStack(t, "narrow"),
};
