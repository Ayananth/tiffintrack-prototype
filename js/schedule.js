(function () {
  const now = TT.nowIST();
  const days = TT.scheduleDays(now, 7);
  const params = new URLSearchParams(location.search);
  let selectedIso = params.get("date");
  const dayIsos = days.map(function (d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  });
  if (!selectedIso || dayIsos.indexOf(selectedIso) === -1) {
    selectedIso = dayIsos[0];
  }
  const selectedDate = days[dayIsos.indexOf(selectedIso)];

  const chips = document.getElementById("date-chips");
  chips.innerHTML = days
    .map(function (d, i) {
      const iso = dayIsos[i];
      const active = iso === selectedIso ? " is-active" : "";
      const label = d.toLocaleDateString("en-IN", { weekday: "short" });
      const sub = d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
      return (
        '<a href="schedule.html?date=' +
        iso +
        '" class="tt-date-chip' +
        active +
        '"' +
        (active ? ' aria-current="date"' : "") +
        "><strong>" +
        label +
        "</strong><span>" +
        sub +
        "</span></a>"
      );
    })
    .join("");

  const result = TT.mealsForDate(selectedDate, now);
  const meals = result.meals;
  const refundTotal = result.refundTotal;

  document.getElementById("schedule-heading").textContent =
    selectedDate.toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  document.getElementById("schedule-lead").textContent = refundTotal
    ? "Cancelling eligible meals now would refund up to ₹" + refundTotal + " to wallet."
    : "Cut-offs for this day have passed — cancel still works, but with no refund.";

  const list = document.getElementById("schedule-list");
  list.innerHTML = meals
    .map(function (m) {
      return TT.mealCardHTML(m, "schedule-meal-card");
    })
    .join("");
  TT.bindCancelButtons(list);

  const dayBtn = document.getElementById("cancel-day-btn");
  const dayMsg = document.getElementById("cancel-day-msg");
  dayBtn.dataset.refund = String(refundTotal);
  dayBtn.dataset.date = selectedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });

  dayBtn.addEventListener("click", function () {
    const refund = Number(dayBtn.dataset.refund || 0);
    const dateLabel = dayBtn.dataset.date;
    const promptText =
      refund > 0
        ? "Cancel all meals on " + dateLabel + "? Eligible refunds: ₹" + refund + "."
        : "Cancel all meals on " + dateLabel + " with no refund?";
    if (!window.confirm(promptText)) return;

    list.querySelectorAll(".schedule-meal-card").forEach(function (card) {
      const btn = card.querySelector(".cancel-meal-btn");
      if (!btn || btn.disabled) return;
      const meal = btn.dataset.meal;
      const mealRefund = btn.dataset.refund;
      const refundOk = btn.dataset.refundAvailable === "true";
      btn.disabled = true;
      btn.textContent = meal + " cancelled";
      const msg = card.querySelector(".cancel-meal-msg");
      if (msg) {
        msg.hidden = false;
        msg.textContent = refundOk
          ? meal + " cancelled. ₹" + mealRefund + " will be credited (dummy)."
          : meal + " cancelled with no refund (dummy).";
      }
      card.classList.add("is-cancelled");
    });

    dayBtn.disabled = true;
    dayBtn.textContent = "Day cancelled";
    if (dayMsg) {
      dayMsg.hidden = false;
      dayMsg.textContent =
        refund > 0
          ? "All meals cancelled. Up to ₹" + refund + " will be credited (dummy)."
          : "All meals cancelled with no refund (dummy).";
    }
  });
})();
