(function () {
  "use strict";

  const Portal = window.MKPortal;
  if (!Portal) return;

  const $ = (id) => document.getElementById(id);
  const t = (key) => Portal.t(key);

  // Strict scheme whitelist for publications.json / publications_data.js.
  // Allows https:, a local hash, or a relative assets/ path. Anything else is dropped.
  function allowedPublicationUrl(raw) {
    if (typeof raw !== "string") return "";
    const value = raw.trim();
    if (!value || /[\u0000-\u001F\u007F]/.test(value)) return "";
    if (value.charAt(0) === "#") {
      return /^#[A-Za-z0-9_-]+$/.test(value) ? value : "";
    }
    if (value.indexOf("assets/") === 0) {
      if (value.indexOf("..") !== -1 || value.indexOf("\\") !== -1 || value.indexOf(":") !== -1 || value.indexOf("//") !== -1) {
        return "";
      }
      return /^assets\/[A-Za-z0-9._/-]+$/.test(value) ? value : "";
    }
    if (!/^https:\/\//i.test(value)) return "";
    try {
      const url = new URL(value);
      return url.protocol === "https:" ? url.href : "";
    } catch (err) {
      return "";
    }
  }

  let currentFilter = "all";
  let allPublications = [];

  function normalizePayload(data) {
    const raw = (data && Array.isArray(data.publications)) ? data.publications : [];
    // Defense in depth: only render published items even if status field is present
    return raw.filter((item) => !item.status || String(item.status).toLowerCase() === "published");
  }

  function updateCounts() {
    const total = allPublications.length;
    const articles = allPublications.filter((p) => p.type === "article").length;
    const posts = allPublications.filter((p) => p.type === "post").length;
    const briefs = allPublications.filter((p) => Boolean(p.pdf_url)).length;

    const cAll = $("pubCountAll");
    const cArt = $("pubCountArticles");
    const cPost = $("pubCountPosts");
    const cBrief = $("pubCountBriefs");
    if (cAll) cAll.textContent = "(" + total + ")";
    if (cArt) cArt.textContent = "(" + articles + ")";
    if (cPost) cPost.textContent = "(" + posts + ")";
    if (cBrief) cBrief.textContent = "(" + briefs + ")";
  }

  function buildCard(item, lang) {
    const isAr = lang === "ar";
    const card = document.createElement("article");
    card.className = "series-card pub-card";

    // Meta row: badges + date
    const meta = document.createElement("div");
    meta.className = "pub-meta-row";

    const badgeGroup = document.createElement("div");
    badgeGroup.className = "pub-badge-group";

    const typeBadge = document.createElement("span");
    typeBadge.className = "status-badge " + (item.type === "article" ? "" : "status-post");
    typeBadge.textContent = item.type === "article" ? t("pub_type_article") : t("pub_type_post");
    badgeGroup.appendChild(typeBadge);

    if (item.featured) {
      const featBadge = document.createElement("span");
      featBadge.className = "status-badge status-featured";
      featBadge.textContent = t("pub_featured");
      badgeGroup.appendChild(featBadge);
    }

    const dateSpan = document.createElement("span");
    dateSpan.className = "pub-date";
    dateSpan.setAttribute("dir", "ltr");
    dateSpan.textContent = item.date || "";

    meta.appendChild(badgeGroup);
    meta.appendChild(dateSpan);
    card.appendChild(meta);

    // Optional thumbnail. src and href are assigned only after the scheme whitelist.
    const imgSrc = allowedPublicationUrl(item.image);
    if (imgSrc) {
      const img = document.createElement("img");
      img.className = "pub-thumb";
      img.src = imgSrc;
      img.loading = "lazy";
      img.alt = (isAr ? item.title_ar : item.title_en) || item.title_en || "";

      const thumbHref = allowedPublicationUrl(item.linkedin_url);
      if (thumbHref) {
        const imgLink = document.createElement("a");
        imgLink.className = "pub-thumb-link";
        imgLink.href = thumbHref;
        imgLink.target = "_blank";
        imgLink.rel = "noopener noreferrer";
        imgLink.appendChild(img);
        card.appendChild(imgLink);
      } else {
        card.appendChild(img);
      }
    }

    // Title & summary
    const h3 = document.createElement("h3");
    h3.textContent = (isAr ? item.title_ar : item.title_en) || item.title_en || "";
    card.appendChild(h3);

    const p = document.createElement("p");
    p.textContent = (isAr ? item.summary_ar : item.summary_en) || item.summary_en || "";
    card.appendChild(p);

    // Tags
    if (Array.isArray(item.tags) && item.tags.length > 0) {
      const tagsRow = document.createElement("div");
      tagsRow.className = "pub-tags";
      tagsRow.setAttribute("dir", "ltr");
      item.tags.forEach((tagTxt) => {
        const sp = document.createElement("span");
        sp.className = "pub-tag";
        sp.textContent = tagTxt;
        tagsRow.appendChild(sp);
      });
      card.appendChild(tagsRow);
    }

    // Links
    const links = document.createElement("div");
    links.className = "card-links";

    const pdfHref = allowedPublicationUrl(item.pdf_url);
    if (pdfHref) {
      const pdfLink = document.createElement("a");
      pdfLink.className = "card-link";
      pdfLink.href = pdfHref;
      pdfLink.target = "_blank";
      pdfLink.rel = "noopener noreferrer";
      pdfLink.textContent = t("link_download_pdf") || "Download PDF Brief";
      links.appendChild(pdfLink);
    }

    const liHref = allowedPublicationUrl(item.linkedin_url);
    if (liHref) {
      const liLink = document.createElement("a");
      liLink.className = "card-link";
      liLink.href = liHref;
      liLink.target = "_blank";
      liLink.rel = "noopener noreferrer";
      liLink.textContent = t("link_read_li");
      links.appendChild(liLink);
    }

    const toolHref = allowedPublicationUrl(item.tool_anchor);
    if (toolHref) {
      const toolLink = document.createElement("a");
      toolLink.className = "card-link";
      toolLink.href = toolHref.charAt(0) === "#" ? "tools.html" + toolHref : toolHref;
      toolLink.textContent = t("link_open_tool");
      links.appendChild(toolLink);
    }

    const ghHref = allowedPublicationUrl(item.github_url);
    if (ghHref) {
      const ghLink = document.createElement("a");
      ghLink.className = "card-link";
      ghLink.href = ghHref;
      ghLink.target = "_blank";
      ghLink.rel = "noopener noreferrer";
      ghLink.textContent = t("link_github_repo");
      links.appendChild(ghLink);
    }

    card.appendChild(links);
    return card;
  }

  function render() {
    const grid = $("publicationsGrid");
    if (!grid) return;

    updateCounts();
    const lang = Portal.getLang();
    const filtered = currentFilter === "all"
      ? allPublications
      : currentFilter === "brief"
        ? allPublications.filter((p) => Boolean(p.pdf_url))
        : allPublications.filter((p) => p.type === currentFilter);

    grid.innerHTML = "";
    if (filtered.length === 0) {
      const empty = document.createElement("p");
      empty.className = "section-sub";
      empty.textContent = t("pub_empty");
      grid.appendChild(empty);
      return;
    }

    filtered.forEach((item) => {
      grid.appendChild(buildCard(item, lang));
    });
  }

  function setFilter(filterKey) {
    currentFilter = filterKey;
    document.querySelectorAll(".pub-filter-btn[data-pub-filter]").forEach((btn) => {
      const active = btn.getAttribute("data-pub-filter") === currentFilter;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    render();
  }

  // Event wiring
  document.querySelectorAll(".pub-filter-btn[data-pub-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setFilter(btn.getAttribute("data-pub-filter"));
    });
  });

  Portal.onLangChange(() => {
    render();
  });

  // Initial load from publications_data.js (works on file:// and http://)
  if (window.KOHLA_PUBLICATIONS) {
    allPublications = normalizePayload(window.KOHLA_PUBLICATIONS);
    render();
  }

  // Live JSON refresh when served over http(s)
  if (typeof window.fetch === "function" && (window.location.protocol === "http:" || window.location.protocol === "https:")) {
    window.fetch("publications.json", { cache: "no-cache" })
      .then((resp) => (resp.ok ? resp.json() : null))
      .then((jsonData) => {
        if (jsonData) {
          allPublications = normalizePayload(jsonData);
          render();
        }
      })
      .catch(() => {
        /* Fallback to window.KOHLA_PUBLICATIONS already rendered */
      });
  }
})();
