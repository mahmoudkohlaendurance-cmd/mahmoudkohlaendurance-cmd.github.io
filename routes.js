(function () {
  "use strict";

  var root = document.getElementById("routes");
  if (!root) return;

  var buttons = root.querySelectorAll(
    '[data-route="both"], [data-route="a"], [data-route="c"]'
  );
  if (!buttons.length) return;

  var lineGroup = document.querySelector("svg g[data-line]");
  var chart = lineGroup ? lineGroup.ownerSVGElement : null;

  function groups(line) {
    return chart
      ? chart.querySelectorAll('g[data-line="' + line + '"]')
      : [];
  }

  function show(list, visible) {
    for (var i = 0; i < list.length; i++) {
      list[i].style.display = visible ? "" : "none";
    }
  }

  function apply(route) {
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute(
        "aria-pressed",
        buttons[i].getAttribute("data-route") === route ? "true" : "false"
      );
    }
    show(groups("a"), route === "both" || route === "a");
    show(groups("c"), route === "both" || route === "c");
  }

  function pressedIndex() {
    for (var i = 0; i < buttons.length; i++) {
      if (buttons[i].getAttribute("aria-pressed") === "true") return i;
    }
    return 0;
  }

  function selectIndex(index) {
    var next = buttons[index];
    if (!next) return;
    next.focus();
    apply(next.getAttribute("data-route"));
  }

  for (var i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener("click", function () {
      apply(this.getAttribute("data-route"));
    });
  }

  root.addEventListener("keydown", function (event) {
    var rtl = getComputedStyle(root).direction === "rtl";
    var delta = 0;
    var jump = null;

    if (event.key === "ArrowDown") delta = 1;
    else if (event.key === "ArrowUp") delta = -1;
    else if (event.key === "ArrowRight") delta = rtl ? -1 : 1;
    else if (event.key === "ArrowLeft") delta = rtl ? 1 : -1;
    else if (event.key === "Home") jump = 0;
    else if (event.key === "End") jump = buttons.length - 1;
    else return;

    event.preventDefault();

    var current = -1;
    for (var n = 0; n < buttons.length; n++) {
      if (buttons[n] === document.activeElement) {
        current = n;
        break;
      }
    }
    if (current < 0) current = pressedIndex();

    var index =
      jump === null
        ? (current + delta + buttons.length) % buttons.length
        : jump;
    selectIndex(index);
  });

  apply(buttons[pressedIndex()].getAttribute("data-route"));
})();
