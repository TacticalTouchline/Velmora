const FA_ITEMS = [
  ["national-team.html", "Overview", "fa-overview"],
  ["clubs.html", "Clubs", "fa-clubs"],
  ["derbies.html", "Derbies and Rivalries", "fa-derbies"],
  ["honours.html", "Roll of Honour", "fa-honours"],
];

const NATION_ITEMS = [
  ["about.html", "History", "about"],
  ["timeline.html", "Timeline", "nation-timeline"],
  ["regions.html", "Regions", "nation-regions"],
  ["politics.html", "Politics and Governance", "nation-politics"],
  ["culture.html", "Society and Culture", "nation-culture"],
  ["people.html", "People", "nation-people"],
];

export function renderNav(current) {
  const faActive = typeof current === "string" && current.startsWith("fa");
  const nationActive = current === "about" || (typeof current === "string" && current.startsWith("nation"));
  return `<nav class="site-nav" aria-label="Site">
    <a class="brand" href="index.html">VELMORA</a>
    <ul>
      <li><a href="index.html"${current === "map" ? ' aria-current="page"' : ""}>Map</a></li>
      <li><a href="geography.html"${current === "geography" ? ' aria-current="page"' : ""}>Geography</a></li>
      <li class="nav-dropdown">
        <button type="button" class="nav-dropdown-btn" aria-haspopup="true" aria-expanded="false"${nationActive ? ' aria-current="page"' : ""}>The Nation</button>
        <ul class="nav-dropdown-menu">
          ${NATION_ITEMS.map(([href, label, key]) => `<li><a href="${href}"${key === current ? ' aria-current="page"' : ""}>${label}</a></li>`).join("")}
        </ul>
      </li>
      <li class="nav-dropdown">
        <button type="button" class="nav-dropdown-btn" aria-haspopup="true" aria-expanded="false"${faActive ? ' aria-current="page"' : ""}>Velmoran FA</button>
        <ul class="nav-dropdown-menu">
          ${FA_ITEMS.map(([href, label, key]) => `<li><a href="${href}"${key === current ? ' aria-current="page"' : ""}>${label}</a></li>`).join("")}
        </ul>
      </li>
      <li><a href="glossary.html"${current === "glossary" ? ' aria-current="page"' : ""}>Glossary</a></li>
      <li><a href="download.html"${current === "download" ? ' aria-current="page"' : ""}>Download</a></li>
    </ul>
  </nav>`;
}


export function wireNav() {
  // There can be more than one dropdown in the nav (e.g. "The Nation" and
  // "Velmoran FA"), so wire each one independently rather than assuming
  // a single dropdown exists.
  document.querySelectorAll(".nav-dropdown").forEach((item) => {
    const btn = item.querySelector(".nav-dropdown-btn");
    const menu = item.querySelector(".nav-dropdown-menu");
    if (!btn || !menu) return;

    const isOpen = () => item.classList.contains("is-open");
    const close = () => {
      item.classList.remove("is-open");
      btn.setAttribute("aria-expanded", "false");
    };
    const open = () => {
      // Close any other open dropdown first, so only one is open at a time.
      document.querySelectorAll(".nav-dropdown.is-open").forEach((other) => {
        if (other !== item) {
          other.classList.remove("is-open");
          other.querySelector(".nav-dropdown-btn")?.setAttribute("aria-expanded", "false");
        }
      });
      item.classList.add("is-open");
      btn.setAttribute("aria-expanded", "true");
    };

    // Touch devices don't hover, so a tap toggles it instead.
    btn.addEventListener("click", (ev) => {
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        return;
      }

      ev.stopPropagation();
      if (isOpen()) close();
      else open();
    });
    document.addEventListener("click", (ev) => {
      if (isOpen() && !ev.target.closest(".nav-dropdown")) close();
    });
    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape" && isOpen()) {
        close();
        btn.focus();
      }
    });
  });
}