// Homepage announcement banner: dismiss button, remembered per announcement id.
// The banner is server-rendered; the inline head script hides an already
// dismissed one before first paint (html.announcement-dismissed).
(function () {
  var el = document.getElementById("announcement");
  if (!el) return;
  var id = el.getAttribute("data-announcement-id") || "";
  var btn = el.querySelector(".announcement-close");
  if (!btn) return;
  // Only offer dismissal when JS runs; the button's space is reserved in the
  // markup (visibility: hidden) so revealing it causes no layout shift.
  btn.removeAttribute("data-pending");
  btn.addEventListener("click", function () {
    try {
      localStorage.setItem("announcementDismissed", id);
    } catch (e) {
      /* storage blocked: dismiss for this page view only */
    }
    document.documentElement.classList.add("announcement-dismissed");
    // Move focus somewhere sensible instead of losing it with the removed button.
    var target = document.getElementById("page-root");
    if (target) {
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    }
  });
})();
