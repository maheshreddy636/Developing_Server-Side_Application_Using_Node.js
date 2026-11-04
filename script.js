// Small client-side interaction: smooth navigation and a current-time display in the console.
document.querySelectorAll('a[href^="#"]').forEach(function (link) {
  link.addEventListener("click", function () {
    const target = document.querySelector(link.getAttribute("href"));
    if (target) target.scrollIntoView({ behavior: "smooth" });
  });
});
console.log("Elegent Interior Studio page loaded from the Node.js HTTP server.");