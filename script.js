(function () {
  const once = true;
  if (!window.__inViewIO) {
    window.__inViewIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("animate");
            if (once) window.__inViewIO.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -5% 0px" }
    );
  }

  window.initInViewAnimations = function (selector = ".animate-on-scroll") {
    document.querySelectorAll(selector).forEach((el) => {
      window.__inViewIO.observe(el);
    });
  };

  document.addEventListener("DOMContentLoaded", () => {
    initInViewAnimations();
    syncProjectsFromJson();
    initCertificatesSection();
    initContactForm();
    initRecruiterAnalyzer();
    initCustomCursor();
  });
})();

function toggleMobileNav(forceOpen) {
  const menu = document.getElementById("mobile-nav-menu");
  if (!menu) return;
  if (typeof forceOpen === "boolean") {
    menu.classList.toggle("hidden", !forceOpen);
  } else {
    menu.classList.toggle("hidden");
  }
}

let moreProjectsExpanded = false;

function toggleMoreProjects(forceShow) {
  const moreGrid = document.getElementById("more-projects-grid");
  const label = document.getElementById("view-more-label");
  if (!moreGrid || !label) return;

  moreProjectsExpanded =
    typeof forceShow === "boolean" ? forceShow : !moreProjectsExpanded;

  if (moreProjectsExpanded) {
    moreGrid.classList.remove("hidden");
    moreGrid.classList.add("grid");
    label.textContent = "Show Fewer Projects";
  } else {
    moreGrid.classList.add("hidden");
    moreGrid.classList.remove("grid");
    const count = moreGrid.querySelectorAll(".more-project-card").length;
    label.textContent = `View More Projects (${count})`;
  }
}

function updateMissionFilter(category) {
  const btnAll = document.getElementById("filter-all");
  const btnAi = document.getElementById("filter-ai-ml");
  const btnWeb = document.getElementById("filter-web-mobile");

  const cardAres = document.getElementById("card-ares");
  const cardGateway = document.getElementById("card-gateway");
  const cardTitan = document.getElementById("card-titan");
  const stackRight = document.getElementById("stack-right");

  const btns = [btnAll, btnAi, btnWeb];
  btns.forEach((b) => {
    if (!b) return;
    b.className =
      "filter-btn px-3.5 py-2 sm:px-5 sm:py-2.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-300 flex items-center gap-2 text-white/50 hover:text-white hover:bg-white/5";
  });

  const activeClass =
    "filter-btn px-3.5 py-2 sm:px-5 sm:py-2.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-300 flex items-center gap-2 bg-white text-neutral-950 shadow-lg shadow-white/5 scale-105";

  document.querySelectorAll(".more-project-card").forEach((card) => {
    const cat = card.getAttribute("data-category");
    card.style.display = category === "all" || cat === category ? "block" : "none";
  });

  if (category === "all") {
    btnAll.className = activeClass;

    cardAres.style.display = "block";
    stackRight.style.display = "flex";
    cardGateway.style.display = "block";
    cardTitan.style.display = "block";

    setTimeout(() => {
      cardAres.classList.remove("opacity-0", "scale-95", "hidden");
      stackRight.classList.remove("opacity-0", "scale-95", "hidden");
      cardGateway.classList.remove("opacity-0", "flex-[0]");
      cardTitan.classList.remove("opacity-0", "flex-[0]");

      stackRight.classList.remove("lg:col-span-12");
      stackRight.classList.add("lg:col-span-4");
      cardGateway.classList.add("flex-1");
      cardTitan.classList.add("flex-1");
    }, 50);
  } else if (category === "web-mobile") {
    btnWeb.className = activeClass;
    toggleMoreProjects(true);

    cardAres.style.display = "block";
    stackRight.style.display = "flex";
    cardTitan.style.display = "block";

    cardGateway.classList.add("opacity-0", "flex-[0]");
    setTimeout(() => {
      cardGateway.style.display = "none";
    }, 300);

    cardAres.classList.remove("opacity-0", "scale-95", "hidden");
    stackRight.classList.remove("opacity-0", "scale-95", "hidden");
    cardTitan.classList.remove("opacity-0", "flex-[0]");

    stackRight.classList.remove("lg:col-span-12");
    stackRight.classList.add("lg:col-span-4");
    cardTitan.classList.add("flex-1");
  } else if (category === "ai-ml") {
    btnAi.className = activeClass;
    toggleMoreProjects(true);

    cardGateway.style.display = "block";
    stackRight.style.display = "flex";

    cardAres.classList.add("opacity-0", "scale-95");
    cardTitan.classList.add("opacity-0", "flex-[0]");

    setTimeout(() => {
      cardAres.style.display = "none";
      cardTitan.style.display = "none";
    }, 300);

    stackRight.classList.remove("opacity-0", "scale-95", "hidden");
    cardGateway.classList.remove("opacity-0", "flex-[0]");

    stackRight.classList.remove("lg:col-span-4");
    stackRight.classList.add("lg:col-span-12");
    cardGateway.classList.add("flex-1");
  }
}

/**
 * Dynamically hydrates the expandable projects grid from Portfolio/data/projects.json
 * when served over HTTP/HTTPS; falls back to the static HTML cards on file://.
 */
async function syncProjectsFromJson() {
  const moreGrid = document.getElementById("more-projects-grid");
  if (!moreGrid || window.location.protocol === "file:") return;

  try {
    const res = await fetch("./data/projects.json");
    if (!res.ok) return;
    const projects = await res.json();
    const featuredTitles = new Set([
      "FairTab",
      "Alzheimer-Speech-Detection-Research",
      "Nexus-Drive",
    ]);

    const remaining = projects.filter((p) => !featuredTitles.has(p.title));
    if (!remaining.length) return;

    moreGrid.innerHTML = remaining
      .map((project, idx) => {
        const isAi =
          /ai|ml|machine learning|research|assistant/i.test(project.category) ||
          (project.tags || []).some((t) => /ai|gemini|ml|fuzzy/i.test(t));
        const filterCat = isAi ? "ai-ml" : "web-mobile";
        const badgeColor = isAi ? "text-emerald-400" : "text-amber-400";
        const imgPath = project.image;
        const num = String(idx + 4).padStart(2, "0");
        const tags = (project.tags || []).slice(0, 3).join(" • ");

        return `
          <a href="${project.link}" target="_blank" rel="noopener noreferrer" data-category="${filterCat}" class="more-project-card group relative h-[360px] rounded-[2rem] overflow-hidden bg-neutral-900 border border-white/10 shadow-xl hover:border-white/20 transition-all duration-500 block">
            <div class="absolute inset-0 z-0">
              <img src="${imgPath}" class="w-full h-full object-cover opacity-45 group-hover:opacity-70 group-hover:scale-105 transition-all duration-700 grayscale group-hover:grayscale-0" alt="${project.title}">
              <div class="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/40 to-transparent"></div>
            </div>
            <div class="absolute top-6 left-6 right-6 flex justify-between items-center z-20">
              <span class="px-3 py-1 bg-white/10 backdrop-blur border border-white/10 rounded-full text-[10px] uppercase tracking-widest font-mono ${badgeColor}">${project.category}</span>
              <span class="font-bricolage text-xs text-white/60">${num}</span>
            </div>
            <div class="absolute bottom-0 left-0 w-full p-7 z-20">
              <h3 class="text-2xl font-bricolage font-medium text-white mb-2">${project.title}</h3>
              <p class="text-white/60 text-sm line-clamp-2 mb-4">${project.description}</p>
              <span class="text-[10px] font-mono uppercase tracking-widest text-white/40">${tags}</span>
            </div>
          </a>`;
      })
      .join("");

    const label = document.getElementById("view-more-label");
    if (label && !moreProjectsExpanded) {
      label.textContent = `View More Projects (${remaining.length})`;
    }
  } catch (err) {
    // Keep static fallback cards if fetch is unavailable
  }
}


const FALLBACK_CERTIFICATES = [
  { title: "Artificial Intelligence", category: "linkedin", issuer: "Microsoft", image: "./images/Certificates/AI for managers.jpg", link: "https://www.linkedin.com/learning/certificates/c176a56b3d4775c28455aa6bb2f45c45609006c4c4ee58395183f40fb79b5e5a?trk=share_certificate" },
  { title: "Data Analysis", category: "linkedin", issuer: "Microsoft", image: "./images/Certificates/Data Analysis.jpg", link: "https://www.linkedin.com/learning/certificates/d0aaaad08fa7775b6f5afd7e97083732f75930d657e3b1eebc884d9c16423698?trk=share_certificate" },
  { title: "C++", category: "linkedin", issuer: "C++ Institute", image: "./images/Certificates/C++.jpg", link: "https://www.linkedin.com/learning/certificates/34a3b02da82f834acb10cd202376a9cf37ff86d4753f8b66ab7e6cbc146e1485?trk=share_certificate" },
  { title: "GitHub", category: "linkedin", issuer: "GitHub", image: "./images/Certificates/GitHub.jpg", link: "https://www.linkedin.com/learning/certificates/2f6ad46912aff99b64773aac7650d82ee60f4cb3f760b62de0d27b7101577e92?trk=share_certificate" },
  { title: "Azure Generative AI", category: "linkedin", issuer: "Microsoft", image: "./images/Certificates/Azure Generative AI.jpg", link: "https://www.linkedin.com/learning/certificates/94c197522196c178f6c7696e902b245f5e49ffa883ac5556b457cc3181b2e1ab?trk=share_certificate" },
  { title: "JavaScript", category: "linkedin", issuer: "Mozilla", image: "./images/Certificates/JavaScript.jpg", link: "https://www.linkedin.com/learning/certificates/1c4f943e3020781aa8c6d7fc49eae39adf65de8faaba9c94997824276333e181?trk=share_certificate" },
  { title: "Java", category: "linkedin", issuer: "JetBrains", image: "./images/Certificates/Java.jpg", link: "https://www.linkedin.com/learning/certificates/879a8135ca7852694e966d194682fc242a9c36fa35569dd7732e2d9f36e5c69a?trk=share_certificate" },
  { title: "Generative AI", category: "linkedin", issuer: "Adobe", image: "./images/Certificates/Generative AI.jpg", link: "https://www.linkedin.com/learning/certificates/a4e012c54c8615880657d8b79f7a579700d82e7558ed5d177280f91798cfcf81?trk=share_certificate" },
  { title: "Artificial Intelligence", category: "corizo", issuer: "Corizo", image: "./images/Certificates/Artificial Intelligence.jpg", link: "https://www.linkedin.com/posts/rohit-ghosh-06112002rg_artificialintelligence-internship-corizo-activity-7332075804018778112-DvKs?utm_source=share&utm_medium=member_desktop&rcm=ACoAACOPR9gBMgpNtrQLA8tfCXWpr4XT3xo3S4k" },
  { title: "Web Development", category: "corizo", issuer: "Corizo", image: "./images/Certificates/Web Development.jpg", link: "https://www.linkedin.com/posts/rohit-ghosh-06112002rg_internship-webdevelopment-corizo-activity-7264726900839718912-Xvyt?utm_source=share&utm_medium=member_desktop&rcm=ACoAACOPR9gBMgpNtrQLA8tfCXWpr4XT3xo3S4k" },
  { title: "Cyber Security", category: "corizo", issuer: "Corizo", image: "./images/Certificates/Cyber Security.jpg", link: "https://www.linkedin.com/posts/rohit-ghosh-06112002rg_internship-cybersecurity-corizo-activity-7332076229744832513-3Pxu?utm_source=share&utm_medium=member_desktop&rcm=ACoAACOPR9gBMgpNtrQLA8tfCXWpr4XT3xo3S4k" },
  { title: "Cloud Computing", category: "corizo", issuer: "Corizo", image: "./images/Certificates/Cloud Computing.jpg", link: "https://www.linkedin.com/posts/rohit-ghosh-06112002rg_internship-cloudcomputing-corizo-activity-7332070262609190915-jAG2?utm_source=share&utm_medium=member_desktop&rcm=ACoAACOPR9gBMgpNtrQLA8tfCXWpr4XT3xo3S4k" },
  { title: "App Development", category: "corizo", issuer: "Corizo", image: "./images/Certificates/App Development.jpg", link: "https://www.linkedin.com/posts/rohit-ghosh-06112002rg_internship-androidappdevelopment-corizo-activity-7254227956946935808-7axV?utm_source=share&utm_medium=member_desktop&rcm=ACoAACOPR9gBMgpNtrQLA8tfCXWpr4XT3xo3S4k" },
  { title: "C Sharp", category: "hackerrank", issuer: "HackerRank", image: "./images/Certificates/C Sharp.jpg", link: "https://www.hackerrank.com/certificates/iframe/72dcacef439d" },
  { title: "GoLang", category: "hackerrank", issuer: "HackerRank", image: "./images/Certificates/GoLang.jpg", link: "https://www.hackerrank.com/certificates/iframe/8834def2b725" },
  { title: "SQL", category: "hackerrank", issuer: "HackerRank", image: "./images/Certificates/SQL.jpg", link: "https://www.hackerrank.com/certificates/iframe/3f01e4c1950b" },
  { title: "Python", category: "hackerrank", issuer: "HackerRank", image: "./images/Certificates/Python.jpg", link: "https://www.hackerrank.com/certificates/iframe/d2f94414c139" },
  { title: "Problem Solving", category: "hackerrank", issuer: "HackerRank", image: "./images/Certificates/Problem Solving.jpg", link: "https://www.hackerrank.com/certificates/iframe/d2969e67dcaf" },
  { title: "JavaScript", category: "hackerrank", issuer: "HackerRank", image: "./images/Certificates/JavaScript HR.jpg", link: "https://www.hackerrank.com/certificates/iframe/132ce001f3dc" },
  { title: "Java", category: "hackerrank", issuer: "HackerRank", image: "./images/Certificates/Java HR.jpg", link: "https://www.hackerrank.com/certificates/iframe/4a061bddbb7c" },
  { title: "CSS", category: "hackerrank", issuer: "HackerRank", image: "./images/Certificates/CSS.jpg", link: "https://www.hackerrank.com/certificates/iframe/f89341dfb0b2" },
  { title: "Intel Unnati AI", category: "intel a.i", issuer: "Christ University", image: "./images/Certificates/Intel Unnati AI.jpg", link: "https://www.linkedin.com/posts/rohit-ghosh-06112002rg_intelunnati-artificialintelligence-ai-share-7488072879662620672-QzSL/?utm_source=share&utm_medium=member_desktop&rcm=ACoAACOPR9gBMgpNtrQLA8tfCXWpr4XT3xo3S4k" },
  { title: "AI for Entrepreneurship", category: "intel a.i", issuer: "Skill India Intel A.I", image: "./images/Certificates/Al for Entrepreneurship.jpg", link: "https://courses.skillindiadigital.gov.in/api/custom_api/view_certificate/697a73765d7b423ab0ac67787028b54e" },
  { title: "Generative AI", category: "intel a.i", issuer: "Intel A.I", image: "./images/Certificates/Generative AI Intel.jpg", link: "https://www.linkedin.com/posts/rohit-ghosh-06112002rg_intel-artificialintelligence-generativeai-activity-7332073409939496961-v28N?utm_source=share&utm_medium=member_desktop&rcm=ACoAACOPR9gBMgpNtrQLA8tfCXWpr4XT3xo3S4k" },
  { title: "Entrepreneurship with AI", category: "intel a.i", issuer: "Intel A.I", image: "./images/Certificates/Entrepreneurship with Al.jpg", link: "https://www.linkedin.com/posts/rohit-ghosh-06112002rg_intel-entrepreneurship-artificialintelligence-activity-7332073633609138176-3zO-?utm_source=share&utm_medium=member_desktop&rcm=ACoAACOPR9gBMgpNtrQLA8tfCXWpr4XT3xo3S4k" },
  { title: "Responsible AI", category: "intel a.i", issuer: "Intel A.I", image: "./images/Certificates/Responsible AI.jpg", link: "https://www.linkedin.com/posts/rohit-ghosh-06112002rg_intel-artificialintelligence-internship-activity-7332073862710337536-QUd3?utm_source=share&utm_medium=member_desktop&rcm=ACoAACOPR9gBMgpNtrQLA8tfCXWpr4XT3xo3S4k" },
  { title: "Space AI", category: "intel a.i", issuer: "Intel A.I", image: "./images/Certificates/Space AI.jpg", link: "https://www.linkedin.com/posts/rohit-ghosh-06112002rg_intel-artificialintelligence-space-activity-7332074198833471488-qB45?utm_source=share&utm_medium=member_desktop&rcm=ACoAACOPR9gBMgpNtrQLA8tfCXWpr4XT3xo3S4k" },
  { title: "Java", category: "programming hub", issuer: "Programming Hub", image: "./images/Certificates/Java Programming.jpg", link: "https://www.linkedin.com/posts/rohit-ghosh-06112002rg_internship-java-programminghub-activity-7254239619494367233-mdlH?utm_source=share&utm_medium=member_desktop&rcm=ACoAACOPR9gBMgpNtrQLA8tfCXWpr4XT3xo3S4k" },
  { title: "Python", category: "programming hub", issuer: "Programming Hub", image: "./images/Certificates/Python Programming.jpg", link: "https://www.linkedin.com/posts/rohit-ghosh-06112002rg_internship-python-programminghub-activity-7254238139186085888-UwFt?utm_source=share&utm_medium=member_desktop&rcm=ACoAACOPR9gBMgpNtrQLA8tfCXWpr4XT3xo3S4k" },
  { title: "HTML", category: "programming hub", issuer: "Programming Hub", image: "./images/Certificates/HTML Programming.jpg", link: "https://www.linkedin.com/posts/rohit-ghosh-06112002rg_internship-html-programminghub-activity-7254235059744841731-_npP?utm_source=share&utm_medium=member_desktop&rcm=ACoAACOPR9gBMgpNtrQLA8tfCXWpr4XT3xo3S4k" },
  { title: "JavaScript", category: "programming hub", issuer: "Programming Hub", image: "./images/Certificates/JavaScript Programming.jpg", link: "https://www.linkedin.com/posts/rohit-ghosh-06112002rg_internship-javascript-programminghub-activity-7254239036981030912-oEoj?utm_source=share&utm_medium=member_desktop&rcm=ACoAACOPR9gBMgpNtrQLA8tfCXWpr4XT3xo3S4k" },
  { title: "Python & Ethical Hacking", category: "udemy", issuer: "Udemy", image: "./images/Certificates/Python & Ethical Hacking.jpg", link: "https://www.udemy.com/certificate/UC-5eb4cdd4-85e7-4167-97d0-1616f2016b36/" },
  { title: "JavaScript", category: "udemy", issuer: "Udemy", image: "./images/Certificates/Udemy JavaScript.jpg", link: "https://www.udemy.com/certificate/UC-afab8b91-b376-4c87-b401-99b0b8ea0a85/" },
  { title: "Practical SQL with SQLite", category: "udemy", issuer: "Udemy", image: "./images/Certificates/Udemy Practical SQL with SQLite.jpg", link: "https://www.udemy.com/certificate/UC-59f6e9e4-f5c5-47f5-8828-4158e36504cf/" },
  { title: "YAML Pipeline", category: "udemy", issuer: "Udemy", image: "./images/Certificates/YAML Pipeline.jpg", link: "https://www.udemy.com/certificate/UC-703e0aa0-7bb5-44b4-b010-54267dd6b0ef/" },
  { title: "Cyber Security", category: "coursera", issuer: "Coursera", image: "./images/Certificates/Cyber Security Coursera.jpg", link: "https://www.coursera.org/account/accomplishments/verify/NYB0CVR5KT3S" },
  { title: "Google AI Essentials", category: "coursera", issuer: "Coursera", image: "./images/Certificates/Google AI Essentials.jpg", link: "https://www.coursera.org/account/accomplishments/verify/NP6NR2AAERQ1" },
  { title: "Backend Web Development using NodeJS", category: "others", issuer: "DevTown", image: "./images/Certificates/Web Development Google.jpg", link: "https://www.cert.devtown.in/verify/Z1A6Ra9" },
  { title: "C Sharp", category: "others", issuer: "Infosys", image: "./images/Certificates/C Sharp Infosys.jpg", link: "https://www.linkedin.com/posts/rohit-ghosh-06112002rg_internship-csharp-infosys-activity-7254242876774088706-bfz1?utm_source=share&utm_medium=member_desktop&rcm=ACoAACOPR9gBMgpNtrQLA8tfCXWpr4XT3xo3S4k" },
  { title: "Bring AI to Work", category: "others", issuer: "Google", image: "./images/Certificates/Bring AI to Work.jpg", link: "https://flic.kr/p/2rrsr98" },
  { title: "Accessibility Specialist", category: "others", issuer: "Wix", image: "./images/Certificates/Accessibility Specialist.jpg", link: "https://flic.kr/p/2rrywmZ" }
];

let allCertificates = FALLBACK_CERTIFICATES;
let certFilter = "all";
const CERTS_PAGE_SIZE = 6;
let visibleCertCount = CERTS_PAGE_SIZE;

async function initCertificatesSection() {
  if (window.location.protocol !== "file:") {
    try {
      const res = await fetch("./data/certificates.json");
      if (res.ok) {
        const data = await res.json();
        allCertificates = data.map((c) => ({
          ...c,
          image: c.image,
        }));
      }
    } catch (e) {
      // Use fallback array on file:// or fetch failure
    }
  }
  renderCertificates();
}

function updateCertificateFilter(category) {
  certFilter = category;
  visibleCertCount = CERTS_PAGE_SIZE;

  document.querySelectorAll(".cert-filter-btn").forEach((btn) => {
    const isActive = btn.getAttribute("data-cert-filter") === category;
    btn.className = isActive
      ? "cert-filter-btn px-4 py-2 rounded-full text-xs font-mono uppercase tracking-wider transition-all duration-300 bg-white text-neutral-950 shadow-lg"
      : "cert-filter-btn px-4 py-2 rounded-full text-xs font-mono uppercase tracking-wider transition-all duration-300 text-white/50 hover:text-white hover:bg-white/5 border border-white/10";
  });

  renderCertificates();
}

function loadMoreCertificates() {
  visibleCertCount += CERTS_PAGE_SIZE;
  renderCertificates();
}

function collapseCertificates() {
  visibleCertCount = CERTS_PAGE_SIZE;
  renderCertificates();
  const section = document.getElementById("certificates");
  if (section) section.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderCertificates() {
  const grid = document.getElementById("certificates-grid");
  const moreBtn = document.getElementById("view-more-certs-btn");
  const moreLabel = document.getElementById("view-more-certs-label");
  const lessBtn = document.getElementById("show-less-certs-btn");
  if (!grid) return;

  const filtered =
    certFilter === "all"
      ? allCertificates
      : allCertificates.filter((c) => c.category === certFilter);

  const visible = filtered.slice(0, visibleCertCount);

  grid.innerHTML = visible
    .map(
      (cert) => `
      <a href="${cert.link}" target="_blank" rel="noopener noreferrer" class="group relative rounded-2xl overflow-hidden bg-neutral-900/70 border border-white/10 hover:border-white/25 transition-all duration-500 flex flex-col">
        <div class="relative h-28 sm:h-44 w-full overflow-hidden bg-black">
          <img src="${cert.image}" alt="${cert.title}" loading="lazy" class="w-full h-full object-cover opacity-75 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700">
          <div class="absolute inset-0 bg-gradient-to-t from-neutral-950 via-transparent to-transparent"></div>
          <span class="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-black/70 backdrop-blur border border-white/10 text-[9px] sm:text-[10px] font-mono uppercase tracking-wider text-emerald-400 max-w-[85%] truncate">
            ${cert.issuer}
          </span>
        </div>
        <div class="p-3.5 sm:p-5 flex items-center justify-between gap-2 sm:gap-3 flex-1">
          <div class="min-w-0">
            <h4 class="text-xs sm:text-base font-bricolage font-medium text-white group-hover:text-emerald-50 transition-colors truncate">${cert.title}</h4>
            <p class="text-[9px] sm:text-[11px] font-mono uppercase tracking-wider text-white/40 mt-0.5 sm:mt-1 truncate">${cert.category}</p>
          </div>
          <div class="w-7 h-7 sm:w-9 sm:h-9 rounded-full border border-white/15 flex items-center justify-center text-white/60 group-hover:bg-white group-hover:text-black transition-colors shrink-0">
            <iconify-icon icon="solar:arrow-right-up-linear" width="14"></iconify-icon>
          </div>
        </div>
      </a>`
    )
    .join("");

  if (moreBtn && moreLabel) {
    if (visible.length >= filtered.length) {
      moreBtn.classList.add("hidden");
    } else {
      moreBtn.classList.remove("hidden");
      moreLabel.textContent = `Load More (${visible.length} / ${filtered.length})`;
    }
  }

  if (lessBtn) {
    if (visibleCertCount > CERTS_PAGE_SIZE && filtered.length > CERTS_PAGE_SIZE) {
      lessBtn.classList.remove("hidden");
    } else {
      lessBtn.classList.add("hidden");
    }
  }
}


function toggleExpDetails(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.toggle("hidden");
}

function initContactForm() {
  const form = document.getElementById("contact-form");
  const status = document.getElementById("contact-form-status");
  const btn = document.getElementById("contact-submit-btn");
  if (!form || !status || !btn) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const originalHtml = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = "<span>Sending...</span>";
    status.classList.add("hidden");

    try {
      const res = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        form.reset();
        status.textContent = "Message sent! Thank you for reaching out.";
        status.className = "text-xs font-mono text-center text-emerald-400";
      } else {
        throw new Error("Submission failed");
      }
    } catch (err) {
      status.textContent = "Could not send via Formspree. Please email rghosh1312@gmail.com directly.";
      status.className = "text-xs font-mono text-center text-amber-400";
    } finally {
      btn.disabled = false;
      btn.innerHTML = originalHtml;
    }
  });
}

const FALLBACK_PROJECTS = [
  { title: "FairTab", category: "Fintech / Expense Sharing", description: "Offline-first collaborative shared expense & ledger application.", image: "./images/fairtab_mockup.png", link: "https://github.com/Rohitpvt/FairTab", tags: ["React", "TypeScript", "Firebase", "Tailwind CSS", "PWA"] },
  { title: "AI-Desktop-Assistant-with-GUI", category: "AI Desktop Assistant", description: "Python-based AI Assistant with AI Image Generation, Google Gemini, voice control, and gaming.", image: "./images/desktop_assistant_mockup.png", link: "https://github.com/Rohitpvt/AI-Desktop-Assistant-with-GUI", tags: ["Python", "Google Gemini", "AI"] },
  { title: "AI Study Portal", category: "AI Educational Platform", description: "Smart academic platform powered by AI for content validation and an intelligent chatbot.", image: "./images/study-portal.png", link: "https://github.com/Rohitpvt/Study-Portal", tags: ["Python", "Django", "AI"] },
  { title: "Car-Rental-System", category: "Web Application", description: "Scalable Car Rental platform featuring Google login, KYC verification, and booking.", image: "./images/car-rental.png", link: "https://github.com/Rohitpvt/Car-Rental-System", tags: ["React", "PHP", "MySQL", "JavaScript"] },
  { title: "E-commerce-Web", category: "E-commerce Platform", description: "Tech gadgets e-commerce site with auth, cart management, and admin dashboard.", image: "./images/ecommerce_web_mockup.png", link: "https://github.com/Rohitpvt/E-commerce-Web", tags: ["HTML", "CSS", "JavaScript"] },
  { title: "Online-Voting-System", category: "Mobile Application", description: "Flutter & Dart online voting app with Firebase auth and real-time results.", image: "./images/voting_system_mockup.png", link: "https://github.com/Rohitpvt/Online-Voting-System", tags: ["Flutter", "Dart", "Firebase"] },
  { title: "Modern Portfolio", category: "Web Design", description: "Data-driven portfolio website with modern glassmorphic UI.", image: "./images/portfolio-new.png", link: "https://github.com/Rohitpvt/Portfolio", tags: ["HTML", "CSS", "JavaScript"] },
  { title: "Smart-Wardrobe-AI", category: "AI / Web Development", description: "AI-based clothing organizer providing smart outfit suggestions.", image: "./images/smart_wardrobe_mockup.png", link: "https://github.com/Rohitpvt/Smart-Wardrobe-AI", tags: ["Python", "TypeScript", "Clerk Authentication"] },
  { title: "Nexus-Drive", category: "Web Development / Cloud Storage", description: "Cloud storage gateway aggregating Google Drive and S3-compatible providers.", image: "./images/nexus_drive_mockup.png", link: "https://github.com/Rohitpvt/Nexus-Drive", tags: ["TypeScript", "Cloud Storage", "MySQL"] },
  { title: "Alzheimer-Speech-Detection-Research", category: "Machine Learning / Healthcare", description: "NeuroFuzz-GA hybrid soft computing framework for Alzheimer's and MCI detection.", image: "./images/alzheimer_detection_mockup.png", link: "https://github.com/Rohitpvt/Alzheimer-Speech-Detection-Research", tags: ["Python", "Machine Learning", "Fuzzy Logic"] },
  { title: "Gaming-Arena-WebStore", category: "Web Design / Game Store", description: "Responsive gaming storefront template with high-fidelity visuals.", image: "./images/gaming_arena_mockup.png", link: "https://github.com/Rohitpvt/Gaming-Arena-WebStore", tags: ["HTML", "CSS", "JavaScript"] }
];

function initRecruiterAnalyzer() {
  const openBtn = document.getElementById("open-recruiter-modal-btn");
  const modal = document.getElementById("recruiter-modal");
  const closeBtn = document.getElementById("recruiter-close-btn");
  const overlay = document.getElementById("recruiter-overlay");
  const analyzeBtn = document.getElementById("recruiter-analyze-btn");
  const textarea = document.getElementById("recruiter-input");

  const stateInput = document.getElementById("recruiter-state-input");
  const stateAnim = document.getElementById("recruiter-state-anim");
  const stateResults = document.getElementById("recruiter-state-results");
  const animText = document.getElementById("recruiter-anim-text");

  const keywordDict = {
    python: "Python", react: "React", reactjs: "React", "react.js": "React",
    node: "Node.js", nodejs: "Node.js", "node.js": "Node.js", firebase: "Firebase",
    flutter: "Flutter", dart: "Dart", mongodb: "MongoDB", mongo: "MongoDB",
    mysql: "MySQL", sql: "SQL", fastapi: "FastAPI", api: "REST APIs",
    apis: "REST APIs", backend: "Backend", frontend: "Frontend",
    fullstack: "Full Stack", "full-stack": "Full Stack", cloud: "Cloud Computing",
    aws: "AWS", devops: "DevOps", docker: "Docker", kubernetes: "Kubernetes",
    ai: "Artificial Intelligence", "artificial intelligence": "Artificial Intelligence",
    "machine learning": "Machine Learning", ml: "Machine Learning", nlp: "NLP",
    llm: "LLM", "generative ai": "Generative AI", cybersecurity: "Cyber Security",
    "cyber security": "Cyber Security", javascript: "JavaScript", js: "JavaScript",
    html: "HTML", css: "CSS", "c++": "C++", cpp: "C++", java: "Java",
    c: "C", "c#": "C Sharp", go: "GoLang", golang: "GoLang",
    "data analysis": "Data Analysis", typescript: "TypeScript", tailwind: "Tailwind CSS"
  };

  function toggleModal(show) {
    if (!modal) return;
    const shouldOpen = typeof show === "boolean" ? show : modal.classList.contains("hidden");
    if (shouldOpen) {
      modal.classList.remove("hidden");
      modal.classList.add("flex");
      setTimeout(() => textarea && textarea.focus(), 100);
    } else {
      modal.classList.add("hidden");
      modal.classList.remove("flex");
      setTimeout(() => {
        stateInput && stateInput.classList.remove("hidden");
        stateAnim && stateAnim.classList.add("hidden");
        stateResults && stateResults.classList.add("hidden");
        if (textarea) textarea.value = "";
      }, 200);
    }
  }

  openBtn && openBtn.addEventListener("click", () => toggleModal(true));
  closeBtn && closeBtn.addEventListener("click", () => toggleModal(false));
  overlay && overlay.addEventListener("click", () => toggleModal(false));

  if (analyzeBtn) {
    analyzeBtn.addEventListener("click", () => {
      if (!textarea || !textarea.value.trim()) return;
      const input = textarea.value.toLowerCase();

      stateInput && stateInput.classList.add("hidden");
      stateAnim && stateAnim.classList.remove("hidden");

      const texts = [
        "Reading role requirements...",
        "Matching skills...",
        "Finding relevant projects...",
        "Preparing recruiter pitch..."
      ];
      let i = 0;
      if (animText) animText.textContent = texts[0];
      const textInterval = setInterval(() => {
        i++;
        if (i < texts.length && animText) animText.textContent = texts[i];
      }, 650);

      setTimeout(() => {
        clearInterval(textInterval);
        renderFitResults(input);
        stateAnim && stateAnim.classList.add("hidden");
        stateResults && stateResults.classList.remove("hidden");
      }, 2200);
    });
  }

  function renderFitResults(input) {
    const matchedKeywords = new Set();
    for (const key in keywordDict) {
      const escaped = key.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&");
      const regex = new RegExp(`(^|[^a-zA-Z0-9_#+])${escaped}(?=[^a-zA-Z0-9_#+]|$)`, "i");
      if (regex.test(input)) matchedKeywords.add(keywordDict[key]);
    }

    const matchesArray = Array.from(matchedKeywords);
    if (matchesArray.includes("Frontend")) {
      ["HTML", "CSS", "JavaScript", "React"].forEach((k) => !matchesArray.includes(k) && matchesArray.push(k));
    }
    if (matchesArray.includes("Backend")) {
      ["Node.js", "Python", "MySQL", "MongoDB", "REST APIs"].forEach((k) => !matchesArray.includes(k) && matchesArray.push(k));
    }
    if (matchesArray.includes("Artificial Intelligence") || matchesArray.includes("Machine Learning")) {
      ["Python", "Generative AI"].forEach((k) => !matchesArray.includes(k) && matchesArray.push(k));
    }

    const matchedProjects = FALLBACK_PROJECTS.filter((proj) => {
      const txt = `${proj.title} ${proj.description} ${(proj.tags || []).join(" ")}`.toLowerCase();
      return matchesArray.some((kw) => txt.includes(kw.toLowerCase()));
    });

    const matchedCerts = allCertificates.filter((cert) => {
      const txt = `${cert.title} ${cert.category} ${cert.issuer || ""}`.toLowerCase();
      return matchesArray.some((kw) => txt.includes(kw.toLowerCase()));
    });

    const pitch = matchesArray.length
      ? `Based on your requirements, Rohit has a strong foundation aligned with this role, backed by hands-on projects and certifications in <strong class="text-white">${matchesArray.slice(0, 4).join(", ")}</strong>.`
      : `Rohit has a versatile full-stack and AI/ML skill set with strong software engineering fundamentals and rapid adaptability to ramp up quickly for this role.`;

    const skillsHtml = matchesArray.length
      ? `<div>
          <h4 class="text-xs font-mono uppercase tracking-widest text-emerald-400 mb-2">Matching Skills</h4>
          <div class="flex flex-wrap gap-2">${matchesArray.map((k) => `<span class="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300">${k}</span>`).join("")}</div>
        </div>`
      : "";

    const projectsHtml = matchedProjects.length
      ? `<div>
          <h4 class="text-xs font-mono uppercase tracking-widest text-emerald-400 mb-2">Relevant Projects</h4>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">${matchedProjects.slice(0, 3).map((p) => `
            <a href="${p.link}" target="_blank" rel="noopener noreferrer" class="p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors block">
              <img src="${p.image}" alt="${p.title}" class="w-full h-20 object-cover rounded-lg mb-2">
              <div class="text-sm font-bricolage text-white truncate">${p.title}</div>
              <div class="text-[10px] font-mono text-white/40 truncate">${p.category}</div>
            </a>`).join("")}</div>
        </div>`
      : "";

    const certsHtml = matchedCerts.length
      ? `<div>
          <h4 class="text-xs font-mono uppercase tracking-widest text-emerald-400 mb-2">Relevant Certifications</h4>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">${matchedCerts.slice(0, 3).map((c) => `
            <a href="${c.link}" target="_blank" rel="noopener noreferrer" class="p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors block">
              <div class="text-sm font-bricolage text-white truncate">${c.title}</div>
              <div class="text-[10px] font-mono text-emerald-400 mt-1">${c.issuer}</div>
            </a>`).join("")}</div>
        </div>`
      : "";

    if (stateResults) {
      stateResults.innerHTML = `
        <div>
          <span class="text-[10px] font-mono uppercase tracking-widest text-emerald-400">Analysis Complete</span>
          <h3 class="text-2xl font-bricolage font-medium text-white mt-1">Role Fit Summary</h3>
        </div>
        <p class="text-sm text-white/70 leading-relaxed">${pitch}</p>
        ${skillsHtml}
        ${projectsHtml}
        ${certsHtml}
        <div class="flex flex-wrap gap-3 pt-4 border-t border-white/10">
          <button type="button" onclick="document.getElementById('recruiter-close-btn').click(); location.hash='#projects';" class="flex-1 py-2.5 px-4 rounded-full bg-white text-black text-xs font-mono uppercase tracking-wider font-medium hover:bg-neutral-200 transition-colors">View Projects</button>
          <button type="button" onclick="document.getElementById('recruiter-close-btn').click(); location.hash='#careers';" class="flex-1 py-2.5 px-4 rounded-full bg-white/5 border border-white/15 text-white text-xs font-mono uppercase tracking-wider hover:bg-white/10 transition-colors">Contact Rohit</button>
        </div>
      `;
    }
  }
}


function initCustomCursor() {
  if (!window.matchMedia("(pointer: fine)").matches) return;

  const cursor = document.createElement("div");
  cursor.id = "custom-cursor";
  document.body.appendChild(cursor);
  document.body.classList.add("custom-cursor-enabled");

  let targetX = -100;
  let targetY = -100;
  let currentX = -100;
  let currentY = -100;
  let rafId = null;

  const render = () => {
    currentX += (targetX - currentX) * 0.35;
    currentY += (targetY - currentY) * 0.35;
    cursor.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
    if (Math.abs(targetX - currentX) > 0.1 || Math.abs(targetY - currentY) > 0.1) {
      rafId = requestAnimationFrame(render);
    } else {
      rafId = null;
    }
  };

  window.addEventListener("mousemove", (e) => {
    targetX = e.clientX;
    targetY = e.clientY;
    if (!cursor.classList.contains("is-visible")) {
      currentX = targetX;
      currentY = targetY;
      cursor.classList.add("is-visible");
    }
    const interactive = e.target.closest(
      'a, button, input, textarea, select, [role="button"], .cursor-pointer'
    );
    cursor.classList.toggle("is-hover", Boolean(interactive));
    if (!rafId) rafId = requestAnimationFrame(render);
  });

  window.addEventListener("mousedown", () => cursor.classList.add("is-pressed"));
  window.addEventListener("mouseup", () => cursor.classList.remove("is-pressed"));
  document.addEventListener("mouseleave", () => cursor.classList.remove("is-visible"));
  document.addEventListener("mouseenter", () => cursor.classList.add("is-visible"));
}
