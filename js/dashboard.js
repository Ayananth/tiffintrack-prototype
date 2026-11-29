(function () {
  const now = TT.nowIST();
  const lead = document.getElementById("todays-lead");
  const list = document.getElementById("todays-list");
  if (!lead || !list) return;

  lead.textContent =
    "All meals scheduled for today (" +
    TT.formatDayTime(now) +
    "). Cancel anytime before delivery; refund applies only if you cancel before the cut-off.";

  const deliveries = TT.todaysDeliveries(now);
  list.innerHTML = deliveries.map(function (d) {
    return TT.mealCardHTML(d);
  }).join("");

  TT.bindCancelButtons(list);
})();
