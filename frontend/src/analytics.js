// Lightweight wrapper around the page analytics tag. Analytics is best-effort:
// if the tag script didn't load we just skip the event.
export function trackEvent(action, data = {}) {
  try {
    gtag("event", action, { event_category: "number_rush", ...data });
  } catch {
    // no-op — analytics is optional
  }
}
