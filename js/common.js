/* Shared prototype helpers (IST meal logic, no backend). */
(function (global) {
  const ACTIVE_MEALS = [
    {
      key: "breakfast",
      meal: "Breakfast",
      kitchen: "Amma's Kitchen",
      plan: "Breakfast only",
      item: "Idli (3 pcs) with sambar & chutney",
      window: "7:30–9:00 AM",
      fulfillment: "Restaurant pickup",
      refund: 40,
      cutoffLabel: "Previous night, 9:00 PM",
      cutoffPreviousNight: true,
      cancelCutoffHour: null,
      deliveryEndMinutes: 9 * 60,
    },
    {
      key: "lunch",
      meal: "Lunch",
      kitchen: "Amma's Kitchen",
      plan: "Lunch + Dinner",
      item: "Sambar rice + poriyal + appalam + curd",
      window: "12:00–1:30 PM",
      fulfillment: "Home delivery",
      refund: 60,
      cutoffLabel: "Same day, 9:00 AM",
      cutoffPreviousNight: false,
      cancelCutoffHour: 9,
      deliveryEndMinutes: 13 * 60 + 30,
    },
    {
      key: "dinner",
      meal: "Dinner",
      kitchen: "Amma's Kitchen",
      plan: "Lunch + Dinner",
      item: "Chapati (3) with mixed vegetable curry",
      window: "7:00–8:30 PM",
      fulfillment: "Home delivery",
      refund: 55,
      cutoffLabel: "Same day, 3:00 PM",
      cutoffPreviousNight: false,
      cancelCutoffHour: 15,
      deliveryEndMinutes: 20 * 60 + 30,
    },
  ];

  function nowIST() {
    return new Date(
      new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
    );
  }

  function minutesNow(d) {
    return d.getHours() * 60 + d.getMinutes();
  }

  function formatINR(n) {
    return "₹" + Number(n).toLocaleString("en-IN");
  }

  function formatDayTime(d) {
    const day = d.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      timeZone: "Asia/Kolkata",
    });
    const time = d.toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
      timeZone: "Asia/Kolkata",
    });
    return day + " · " + time + " IST";
  }

  function todaysDeliveries(now) {
    now = now || nowIST();
    const mins = minutesNow(now);
    return ACTIVE_MEALS.map(function (meal) {
      const entry = Object.assign({}, meal);
      if (mins >= meal.deliveryEndMinutes) {
        entry.status = "delivered";
        entry.canCancel = false;
        entry.refundAvailable = false;
      } else {
        entry.canCancel = true;
        entry.refundAvailable = meal.cutoffPreviousNight
          ? false
          : mins < meal.cancelCutoffHour * 60;
        entry.status = entry.refundAvailable ? "scheduled" : "past_cutoff";
      }
      return entry;
    });
  }

  function nextDelivery(now) {
    now = now || nowIST();
    const today = todaysDeliveries(now);
    for (let i = 0; i < today.length; i++) {
      if (today[i].status !== "delivered") {
        const entry = Object.assign({}, today[i]);
        entry.whenLabel = "Today";
        return entry;
      }
    }
    const tomorrow = addDays(startOfDay(now), 1);
    const result = mealsForDate(tomorrow, now);
    const entry = Object.assign({}, result.meals[0]);
    entry.whenLabel = "Tomorrow";
    return entry;
  }

  function startOfDay(d) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  function addDays(d, n) {
    const x = new Date(d);
    x.setDate(x.getDate() + n);
    return x;
  }

  function scheduleDays(now, count) {
    now = now || nowIST();
    const start = addDays(startOfDay(now), 1);
    const days = [];
    for (let i = 0; i < (count || 7); i++) days.push(addDays(start, i));
    return days;
  }

  function refundAvailableForDate(meal, deliveryDate, now) {
    now = now || nowIST();
    let cutoff;
    if (meal.cutoffPreviousNight) {
      cutoff = addDays(startOfDay(deliveryDate), -1);
      cutoff.setHours(21, 0, 0, 0);
    } else {
      cutoff = startOfDay(deliveryDate);
      cutoff.setHours(meal.cancelCutoffHour, 0, 0, 0);
    }
    return now < cutoff;
  }

  function mealsForDate(deliveryDate, now) {
    now = now || nowIST();
    let refundTotal = 0;
    const meals = ACTIVE_MEALS.map(function (meal) {
      const entry = Object.assign({}, meal);
      const ok = refundAvailableForDate(meal, deliveryDate, now);
      entry.refundAvailable = ok;
      entry.canCancel = true;
      if (ok) refundTotal += meal.refund;
      return entry;
    });
    return { meals: meals, refundTotal: refundTotal };
  }

  function kitchenHref() {
    // works from root and profile/
    const inProfile = /\/profile\//.test(location.pathname);
    return inProfile ? "../kitchen.html" : "kitchen.html";
  }

  function bindCancelButtons(root) {
    (root || document).querySelectorAll(".cancel-meal-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const meal = btn.dataset.meal;
        const refund = btn.dataset.refund;
        const refundOk = btn.dataset.refundAvailable === "true";
        const prompt = refundOk
          ? "Cancel " + meal.toLowerCase() + " and refund ₹" + refund + " to your wallet?"
          : "Cancel " + meal.toLowerCase() + " with no refund? The cut-off has passed.";
        if (!window.confirm(prompt)) return;
        const msg = btn.parentElement.querySelector(".cancel-meal-msg");
        btn.disabled = true;
        btn.textContent = meal + " cancelled";
        if (msg) {
          msg.hidden = false;
          msg.textContent = refundOk
            ? "Cancelled. ₹" + refund + " will be credited to your wallet (dummy)."
            : "Cancelled with no refund (dummy).";
        }
      });
    });
  }

  function mealCardHTML(delivery, extraClass) {
    const badge =
      delivery.status === "delivered"
        ? '<span class="tt-service-badge is-yes">Delivered</span>'
        : delivery.refundAvailable
          ? '<span class="tt-service-badge is-yes">Refund available</span>'
          : '<span class="tt-service-badge is-no">No refund available</span>';

    let refundText = "—";
    if (delivery.status !== "delivered") {
      refundText = delivery.refundAvailable
        ? "₹" + delivery.refund + " to wallet"
        : "₹0 (cut-off passed)";
    }

    let actions = "";
    if (delivery.status === "delivered") {
      actions = '<p class="tt-meal-note mb-0">This meal has already been delivered.</p>';
    } else {
      const btnClass = delivery.refundAvailable
        ? "tt-subscribe-btn"
        : "btn-outline-secondary";
      actions =
        '<button type="button" class="btn ' +
        btnClass +
        ' cancel-meal-btn" data-meal="' +
        delivery.meal +
        '" data-refund="' +
        delivery.refund +
        '" data-refund-available="' +
        (delivery.refundAvailable ? "true" : "false") +
        '">Cancel ' +
        delivery.meal.toLowerCase() +
        '</button><p class="tt-picker-hint cancel-meal-msg" hidden></p>';
    }

    return (
      '<article class="tt-upcoming-card ' +
      (extraClass || "") +
      ' mb-3">' +
      '<div class="tt-upcoming-top"><div>' +
      '<p class="tt-detail-kicker mb-1">' +
      delivery.meal +
      " · " +
      delivery.window +
      "</p>" +
      '<h3 class="tt-upcoming-title"><a href="' +
      kitchenHref() +
      '">' +
      delivery.kitchen +
      "</a></h3>" +
      '<p class="tt-upcoming-item">' +
      delivery.item +
      "</p></div>" +
      badge +
      "</div>" +
      '<dl class="tt-info-grid">' +
      "<div><dt>Plan</dt><dd>" +
      delivery.plan +
      "</dd></div>" +
      "<div><dt>Fulfillment</dt><dd>" +
      delivery.fulfillment +
      "</dd></div>" +
      "<div><dt>Cancel cut-off</dt><dd>" +
      delivery.cutoffLabel +
      "</dd></div>" +
      "<div><dt>Refund amount</dt><dd>" +
      refundText +
      "</dd></div></dl>" +
      '<div class="tt-upcoming-actions">' +
      actions +
      "</div></article>"
    );
  }

  global.TT = {
    ACTIVE_MEALS: ACTIVE_MEALS,
    nowIST: nowIST,
    formatINR: formatINR,
    formatDayTime: formatDayTime,
    todaysDeliveries: todaysDeliveries,
    nextDelivery: nextDelivery,
    scheduleDays: scheduleDays,
    mealsForDate: mealsForDate,
    bindCancelButtons: bindCancelButtons,
    mealCardHTML: mealCardHTML,
    kitchenHref: kitchenHref,
    addDays: addDays,
    startOfDay: startOfDay,
  };
})(window);
