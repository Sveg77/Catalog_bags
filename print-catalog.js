const PDF_PATH = "./Katalog_Mariya_Full_v2.pdf";
const TOTAL_PAGES = 27;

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

const root = document.querySelector("#printRoot");
const savePdfBtn = document.querySelector("#savePdfBtn");
savePdfBtn.addEventListener("click", () => window.print());

function pdfPageToLayoutPage(pdfPage) {
  return pdfPage === 1 ? 1 : pdfPage + 1;
}

function formatLayoutRange(startPdf, endPdf) {
  const startLayout = pdfPageToLayoutPage(startPdf);
  const endLayout = pdfPageToLayoutPage(endPdf);
  return startLayout === endLayout
    ? `стр. ${startLayout}`
    : `стр. ${startLayout}-${endLayout}`;
}

function createPdfSheet(pdfPage, layoutPage) {
  const sheet = document.createElement("section");
  sheet.className = "sheet";
  sheet.id = `sheet-${layoutPage}`;

  const frame = document.createElement("iframe");
  frame.className = "sheet-page";
  frame.title = `Каталог, страница ${pdfPage}`;
  frame.src = `${PDF_PATH}#page=${pdfPage}&view=Fit&toolbar=0&navpanes=0&scrollbar=0`;
  frame.tabIndex = -1;
  frame.setAttribute("aria-hidden", "true");

  const folio = document.createElement("div");
  folio.className = "folio";
  folio.textContent = `Страница ${layoutPage}`;

  sheet.append(frame, folio);
  return sheet;
}

function createTocSheet() {
  const sheet = document.createElement("section");
  sheet.className = "sheet toc-sheet";
  sheet.id = "sheet-2";

  const title = document.createElement("h2");
  title.textContent = "Оглавление";

  const note = document.createElement("p");
  note.textContent = "Нажмите на раздел для перехода к нужной странице.";

  const nav = document.createElement("nav");
  nav.setAttribute("aria-label", "Оглавление");

  SECTION_PLAN.forEach((section) => {
    const row = document.createElement("div");
    row.className = "toc-row";
    const targetPage = pdfPageToLayoutPage(section.start);

    const left = document.createElement("a");
    left.href = `#sheet-${targetPage}`;
    left.textContent = section.title;

    const right = document.createElement("a");
    right.href = `#sheet-${targetPage}`;
    right.textContent = formatLayoutRange(section.start, section.end);

    row.append(left, right);
    nav.append(row);
  });

  const folio = document.createElement("div");
  folio.className = "folio";
  folio.textContent = "Страница 2";

  sheet.append(title, note, nav, folio);
  return sheet;
}

function buildPrintCatalog() {
  root.innerHTML = "";
  root.append(createPdfSheet(1, 1));
  root.append(createTocSheet());

  for (let pdfPage = 2; pdfPage <= TOTAL_PAGES; pdfPage += 1) {
    root.append(createPdfSheet(pdfPage, pdfPage + 1));
  }
}

buildPrintCatalog();
