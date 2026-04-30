const PDF_PATH = "./Katalog_Mariya_Full_v2.pdf";
const TOTAL_PAGES = 27;

// Базовая разбивка на разделы (при необходимости легко правится).
const SECTION_PLAN = [
  { title: "Сумки", start: 4, end: 14 },
  { title: "Ковры", start: 15, end: 17 },
  { title: "Корзины", start: 18, end: 20 },
  { title: "Новогодние аксессуары", start: 21, end: 21 },
  { title: "Бутылочницы", start: 22, end: 22 },
  { title: "Ободки", start: 23, end: 23 },
  { title: "Шали", start: 24, end: 24 },
  { title: "Индивидуальные изделия", start: 25, end: 27 },
];

const printBtn = document.querySelector("#printBtn");
const prevPageBtn = document.querySelector("#prevPageBtn");
const nextPageBtn = document.querySelector("#nextPageBtn");
const toStartBtn = document.querySelector("#toStartBtn");
const currentPageLabel = document.querySelector("#currentPageLabel");
const bookShell = document.querySelector("#bookShell");
const bookViewport = document.querySelector("#bookViewport");
const pageLayer = document.querySelector("#pageLayer");
const flipLeft = document.querySelector("#flipLeft");
const flipRight = document.querySelector("#flipRight");

printBtn.addEventListener("click", () => {
  window.location.href = "./print-catalog.html";
});
let currentBookPage = 1;
let isAnimating = false;

function clampSectionRanges(totalPages = TOTAL_PAGES) {
  return SECTION_PLAN.map((section) => {
    const start = Math.max(1, Math.min(section.start, totalPages));
    const end = Math.max(start, Math.min(section.end, totalPages));
    return { ...section, start, end };
  }).filter((section) => section.start <= totalPages);
}

function pdfToBookPage(pdfPage) {
  if (pdfPage <= 1) return 1;
  return pdfPage + 1;
}

function createTocRow(section, anchorId) {
  const row = document.createElement("div");
  row.className = "toc-row";
  const targetBookPage = pdfToBookPage(section.start);

  const titleLink = document.createElement("a");
  titleLink.href = `#${anchorId}`;
  titleLink.textContent = `${section.title}`;
  titleLink.addEventListener("click", (event) => {
    event.preventDefault();
    goToPage(targetBookPage);
  });

  const pageLink = document.createElement("a");
  pageLink.href = `#${anchorId}`;
  pageLink.textContent = `стр. ${section.start}–${section.end}`;
  pageLink.addEventListener("click", (event) => {
    event.preventDefault();
    goToPage(targetBookPage);
  });

  row.append(titleLink, pageLink);
  return row;
}

function getBookPageCount() {
  // 1: титул (pdf page 1), 2: оглавление, 3..: pdf 2..N
  return TOTAL_PAGES + 1;
}

function createPdfFrame(pdfPage) {
  const iframe = document.createElement("iframe");
  iframe.title = `Каталог, страница ${pdfPage}`;
  iframe.loading = "eager";
  // Уникальный URL на каждую страницу: браузерный PDF-viewer не подставляет "последнюю открытую".
  iframe.src = `${PDF_PATH}?bookPage=${pdfPage}#page=${pdfPage}&view=Fit&toolbar=0&navpanes=0&scrollbar=0`;
  return iframe;
}

function buildTocPageContent() {
  const wrap = document.createElement("div");
  wrap.className = "toc-page-content toc-inner";
  const title = document.createElement("h2");
  title.textContent = "Оглавление";
  const subtitle = document.createElement("p");
  subtitle.className = "muted";
  subtitle.textContent = "Нажмите на раздел для перехода к нужной странице";
  const nav = document.createElement("nav");
  nav.setAttribute("aria-label", "Оглавление каталога");
  const sections = clampSectionRanges(TOTAL_PAGES);
  for (const [index, section] of sections.entries()) {
    nav.append(createTocRow(section, `section-${index + 1}`));
  }
  wrap.append(title, subtitle, nav);
  return wrap;
}

function createBookPageElement(bookPage) {
  const node = document.createElement("article");
  node.className = "book-page";
  node.dataset.bookPage = String(bookPage);

  if (bookPage === 2) {
    node.classList.add("toc-page");
    node.append(buildTocPageContent());
    return node;
  }

  const pdfPage = bookPage === 1 ? 1 : bookPage - 1;
  node.append(createPdfFrame(pdfPage));
  return node;
}

function updateControls() {
  const total = getBookPageCount();
  prevPageBtn.disabled = currentBookPage <= 1;
  nextPageBtn.disabled = currentBookPage >= total;
  currentPageLabel.textContent = `Лист ${currentBookPage} из ${total}`;
  // На странице оглавления оставляем кликабельные ссылки, отключая "зоны переворота".
  bookViewport.classList.toggle("toc-active", currentBookPage === 2);
}

function setInitialPage() {
  pageLayer.innerHTML = "";
  pageLayer.append(createBookPageElement(currentBookPage));
  updateControls();
}

function goToPage(targetPage) {
  const total = getBookPageCount();
  const nextPage = Math.max(1, Math.min(total, targetPage));
  if (nextPage === currentBookPage || isAnimating) return;

  isAnimating = true;
  const direction = nextPage > currentBookPage ? "next" : "prev";
  const currentNode = pageLayer.firstElementChild;
  const incomingNode = createBookPageElement(nextPage);
  currentNode.style.zIndex = "2";
  incomingNode.style.zIndex = "1";
  pageLayer.append(incomingNode);
  // Гарантируем старт анимации после вставки в DOM.
  requestAnimationFrame(() => {
    incomingNode.classList.add(direction === "next" ? "flip-in-next" : "flip-in-prev");
    currentNode.classList.add(direction === "next" ? "flip-out-next" : "flip-out-prev");
  });

  setTimeout(() => {
    currentBookPage = nextPage;
    pageLayer.innerHTML = "";
    pageLayer.append(createBookPageElement(currentBookPage));
    updateControls();
    isAnimating = false;
  }, 560);
}

function buildCatalog() {
  prevPageBtn.addEventListener("click", () => goToPage(currentBookPage - 1));
  nextPageBtn.addEventListener("click", () => goToPage(currentBookPage + 1));
  toStartBtn.addEventListener("click", () => {
    goToPage(1);
    bookShell?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  // Перелистывание по клику мышью на левой/правой половине страницы.
  flipLeft.addEventListener("click", () => goToPage(currentBookPage - 1));
  flipRight.addEventListener("click", () => goToPage(currentBookPage + 1));
  setInitialPage();
}

buildCatalog();

// При возврате в таб (bfcache) гарантированно начинаем с титульного листа.
window.addEventListener("pageshow", () => {
  if (currentBookPage !== 1) {
    currentBookPage = 1;
    setInitialPage();
  }
});
