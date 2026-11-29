(function () {
  const mount = document.getElementById("home-next-delivery");
  if (!mount || !window.TT) return;

  const delivery = TT.nextDelivery();
  const refundOk = delivery.refundAvailable;
  const badge = refundOk
    ? '<span class="tt-service-badge is-yes mb-3">Refund available</span>'
    : '<span class="tt-service-badge is-no mb-3">No refund available</span>';
  const btnClass = refundOk ? "tt-subscribe-btn" : "btn-outline-secondary";
  const refundText = refundOk
    ? "₹" + delivery.refund + " to wallet"
    : "₹0 (cut-off passed)";

  mount.innerHTML =
    '<aside class="tt-next-card" aria-label="Next delivery">' +
    '<p class="tt-detail-kicker mb-1">Next delivery · ' +
    delivery.whenLabel +
    "</p>" +
    '<h2 class="tt-next-title">' +
    delivery.meal +
    "</h2>" +
    '<p class="tt-next-item">' +
    delivery.item +
    "</p>" +
    '<dl class="tt-next-meta">' +
    "<div><dt>Kitchen</dt><dd><a href=\"kitchen.html\">" +
    delivery.kitchen +
    "</a></dd></div>" +
    "<div><dt>Window</dt><dd>" +
    delivery.window +
    "</dd></div>" +
    "<div><dt>Refund if cancelled now</dt><dd>" +
    refundText +
    "</dd></div></dl>" +
    badge +
    '<div class="tt-next-actions">' +
    '<button type="button" class="btn ' +
    btnClass +
    ' w-100" id="home-cancel-btn" data-meal="' +
    delivery.meal +
    '" data-refund="' +
    delivery.refund +
    '" data-refund-available="' +
    (refundOk ? "true" : "false") +
    '">Cancel ' +
    delivery.meal.toLowerCase() +
    '</button>' +
    '<p class="tt-picker-hint" id="home-cancel-msg" hidden></p>' +
    '<a href="profile/index.html" class="tt-back-link">See all of today’s meals →</a>' +
    "</div></aside>";

  const btn = document.getElementById("home-cancel-btn");
  const msg = document.getElementById("home-cancel-msg");
  btn.addEventListener("click", function () {
    const meal = btn.dataset.meal;
    const refund = btn.dataset.refund;
    const ok = btn.dataset.refundAvailable === "true";
    const prompt = ok
      ? "Cancel " + meal.toLowerCase() + " and refund ₹" + refund + " to your wallet?"
      : "Cancel " + meal.toLowerCase() + " with no refund? The cut-off has passed.";
    if (!window.confirm(prompt)) return;
    btn.disabled = true;
    btn.textContent = meal + " cancelled";
    msg.hidden = false;
    msg.textContent = ok
      ? "Cancelled. ₹" + refund + " will be credited to your wallet (dummy)."
      : "Cancelled with no refund (dummy).";
  });
})();
