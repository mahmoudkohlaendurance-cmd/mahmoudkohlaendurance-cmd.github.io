(() => {
  const picker = document.querySelector(".case-picker");
  const buttons = Array.from(picker.querySelectorAll("button"));
  function select(button) {
    for (const item of buttons) {
      const current = item === button;
      item.setAttribute("aria-pressed", String(current));
      document.getElementById(item.getAttribute("aria-controls")).hidden = !current;
    }
  }
  for (const button of buttons) button.addEventListener("click", () => select(button));
})();
