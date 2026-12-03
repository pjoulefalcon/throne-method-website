/*
  Homepage text. Fills every element marked data-content="key" with the matching
  text from content/home.json (edit it in Pages CMS under "Homepage text").
  - If a key is missing or left blank, the text already written in index.html stays.
  - A new line (Enter) in the text becomes a line break on the page.
*/
(function () {
  if (typeof HOME === "undefined") return;
  const escape = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  document.querySelectorAll("[data-content]").forEach((el) => {
    const text = HOME[el.dataset.content];
    if (typeof text !== "string" || !text.trim()) return;
    el.innerHTML = escape(text.trim()).replace(/\r?\n/g, "<br>");
  });
})();
