// Header and footer shared by the information pages
(() => {
  const loggedIn = Boolean(localStorage.getItem("token"));
  const link = (href, text) => `<a href="${href}" class="hover:text-blue-400">${text}</a>`;

  document.getElementById("siteHeader").innerHTML = `
    <header class="bg-[#1e293b]">
      <nav aria-label="Main" class="max-w-3xl mx-auto p-4 flex flex-wrap gap-4 items-center">
        <a href="index.html" class="font-bold text-lg mr-auto">SkillForge 🚀</a>
        ${link("help.html", "Help")}
        ${link("about.html", "About")}
        ${link("contact.html", "Contact")}
        ${loggedIn ? link("dashboard.html", "Dashboard") : link("login.html", "Login")}
      </nav>
    </header>`;

  document.getElementById("siteFooter").innerHTML = `
    <footer class="bg-[#1e293b] text-gray-400 text-sm">
      <nav aria-label="Footer" class="max-w-3xl mx-auto p-4 flex flex-wrap gap-4 justify-center">
        ${link("privacy.html", "Privacy")}
        ${link("terms.html", "Terms")}
        ${link("help.html", "Help")}
        ${link("contact.html", "Contact")}
      </nav>
    </footer>`;
})();
