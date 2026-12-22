"use strict";
document.documentElement.classList.add("js");
// The splash is a first-impression flourish, not a loading indicator. Replaying
// it on every internal click of a multi-page site costs each navigation over a
// second of black screen, so it runs once per session. Storage is unavailable
// in some privacy modes — there the splash simply plays as before.
// Phones and tablets never see it (mobile-speed item, 2026-12-22 plan): on a slow
// connection it hid content that had already loaded. 900px is the CSS breakpoint
// where the layout switches to mobile.
if (window.matchMedia && matchMedia("(max-width: 900px)").matches) {
  document.documentElement.classList.add("no-splash");
} else try {
  if (sessionStorage.getItem("z2o:splash") === "1") {
    document.documentElement.classList.add("no-splash");
  } else {
    sessionStorage.setItem("z2o:splash", "1");
  }
} catch (e) { /* storage blocked — keep the splash */ }
