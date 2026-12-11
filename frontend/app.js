
// ========================================
// NYAYABRIEF - PART 2 FRONTEND
// ========================================

const USE_MOCK = true;
const API_BASE_URL = "http://localhost:8000";

// PDF.js configuration
pdfjsLib.GlobalWorkerOptions.workerSrc =
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

// Application state
let state = {
  userName: "Guest",
  role: "lawyer",
  language: "en",
  pdfDoc: null,
  currentPage: 1,
  totalPages: 1,
  uploadedFile: null
};

// DOM references
const $ = (id) => document.getElementById(id);

const loginScreen = $("loginScreen");
const workspaceScreen = $("workspaceScreen");
const loginForm = $("loginForm");

const loginCitizenLangBox = $("loginCitizenLangBox");
const loginCitizenLang = $("loginCitizenLang");

const quickRoleSwitch = $("quickRoleSwitch");
const citizenLangBox = $("citizenLangBox");
const citizenLang = $("citizenLang");
const backToLoginBtn = $("backToLoginBtn");

const dashboardTitle = $("dashboardTitle");
const userGreeting = $("userGreeting");

const lawyerDashboard = $("lawyerDashboard");
const studentDashboard = $("studentDashboard");
const citizenDashboard = $("citizenDashboard");

const pdfUpload = $("pdfUpload");
const prevPageBtn = $("prevPageBtn");
const nextPageBtn = $("nextPageBtn");
const pageIndicator = $("pageIndicator");
const pdfCanvas = $("pdfCanvas");

const quoteBanner = $("activeQuoteBanner");
const quoteText = $("activeQuoteText");

const askInput = $("askInput");
const askBtn = $("askBtn");
const askAnswer = $("askAnswer");

// ========================================
// PDF HIGHLIGHT LAYER
// ========================================

const canvasWrap = pdfCanvas.parentElement;

const pageSurface = document.createElement("div");
pageSurface.className = "pdf-page-surface";

canvasWrap.insertBefore(pageSurface, pdfCanvas);
pageSurface.appendChild(pdfCanvas);

const highlightLayer = document.createElement("div");
highlightLayer.className = "pdf-highlight-layer";
pageSurface.appendChild(highlightLayer);

let activeQuote = "";

// ========================================
// LOGIN AND ROLE SELECTION
// ========================================

document.querySelectorAll('input[name="role"]').forEach((radio) => {
  radio.addEventListener("change", (e) => {
    loginCitizenLangBox.classList.toggle(
      "hidden",
      e.target.value !== "citizen"
    );
  });
});

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const selectedRole = document.querySelector(
    'input[name="role"]:checked'
  ).value;

  state.userName =
    $("userName").value.trim() || "Demo User";

  state.role = selectedRole;

  state.language =
    selectedRole === "citizen"
      ? loginCitizenLang.value
      : "en";

  quickRoleSwitch.value = state.role;
  citizenLang.value = state.language;

  loginScreen.classList.add("hidden");
  workspaceScreen.classList.remove("hidden");

  await syncRoleAndLoadData();
});

// Back to login
backToLoginBtn.addEventListener("click", () => {
  workspaceScreen.classList.add("hidden");
  loginScreen.classList.remove("hidden");
});

// Quick role switch
quickRoleSwitch.addEventListener("change", async (e) => {
  state.role = e.target.value;

  if (state.role !== "citizen") {
    state.language = "en";
  } else {
    state.language = citizenLang.value;
  }

  await syncRoleAndLoadData();
});

// Citizen language change
citizenLang.addEventListener("change", async (e) => {
  if (state.role !== "citizen") return;

  state.language = e.target.value;
  await syncRoleAndLoadData();
});

// ========================================
// DASHBOARD LOADING
// ========================================

async function syncRoleAndLoadData() {
  const isCitizen = state.role === "citizen";

  citizenLangBox.classList.toggle("hidden", !isCitizen);

  userGreeting.textContent =
    `${state.userName} (${state.role.toUpperCase()})`;

  lawyerDashboard.classList.toggle(
    "hidden", state.role !== "lawyer"
  );

  studentDashboard.classList.toggle(
    "hidden", state.role !== "student"
  );

  citizenDashboard.classList.toggle(
    "hidden", state.role !== "citizen"
  );

  if (USE_MOCK) {
    renderFromMock();
  } else {
    await fetchAnalysisFromBackend();
  }
}

// ========================================
// MOCK DATA RENDERING
// ========================================

function renderFromMock() {
  if (state.role === "lawyer") {
    dashboardTitle.textContent = MOCK_ANALYSIS.lawyer.title;

    renderPointList(
      "lawyerPoints",
      MOCK_ANALYSIS.lawyer.points
    );

    renderStatutes(MOCK_ANALYSIS.lawyer.statutes);

  } else if (state.role === "student") {
    dashboardTitle.textContent = MOCK_ANALYSIS.student.title;

    renderPointList(
      "studentPoints",
      MOCK_ANALYSIS.student.points
    );

  } else {
    dashboardTitle.textContent = MOCK_ANALYSIS.citizen.title;

    const items =
      MOCK_ANALYSIS.citizen.translations[state.language] ||
      MOCK_ANALYSIS.citizen.translations.en;

    renderPointList("citizenPoints", items);
  }
}

// ========================================
// SAFE DASHBOARD CONTENT RENDERING
// ========================================

function renderPointList(containerId, items) {
  const container = $(containerId);
  container.replaceChildren();

  items.forEach((item) => {
    const card = document.createElement("div");
    card.className = "summary-item";

    const text = document.createElement("div");
    text.textContent = item.text;

    const button = document.createElement("button");
    button.className = "cite-btn";
    button.textContent = `Jump to Page ${item.page}`;

    button.addEventListener("click", () => {
      jumpToCitation(item.page, item.quote);
    });

    card.append(text, button);
    container.appendChild(card);
  });
}

function renderStatutes(statutes) {
  const container = $("statuteList");
  container.replaceChildren();

  statutes.forEach((statute) => {
    const pill = document.createElement("div");
    pill.className = "statute-pill";

    pill.textContent =
      `${statute.old_law} → ${statute.new_law}: ${statute.note}`;

    container.appendChild(pill);
  });
}

// ========================================
// CITATION NAVIGATION
// ========================================

async function jumpToCitation(pageNum, quote) {
  activeQuote = quote || "";

  quoteBanner.classList.remove("hidden");

  quoteText.textContent =
    `"${activeQuote}" (Page ${pageNum})`;

  if (!state.pdfDoc) {
    alert("Please upload a judgment PDF first.");
    return;
  }

  const page = Math.max(
    1,
    Math.min(Number(pageNum), state.totalPages)
  );

  await renderPdfPage(page, activeQuote);
}

window.jumpToCitation = jumpToCitation;

// ========================================
// PDF UPLOAD
// ========================================

pdfUpload.addEventListener("change", async (e) => {
  const file = e.target.files[0];

  if (!file) return;

  if (file.type !== "application/pdf") {
    alert("Please upload a PDF file.");
    pdfUpload.value = "";
    return;
  }

  try {
    state.uploadedFile = file;

    const buffer = await file.arrayBuffer();

    state.pdfDoc = await pdfjsLib.getDocument({
      data: buffer
    }).promise;

    state.totalPages = state.pdfDoc.numPages;

    state.currentPage = 1;

    quoteBanner.classList.add("hidden");

    await renderPdfPage(1);

    if (!USE_MOCK) {
      await fetchAnalysisFromBackend();
    }

  } catch (error) {
    console.error("PDF upload error:", error);
    alert("Unable to open this PDF. Please try another file.");
  }
});

// ========================================
// PDF PAGE RENDERING
// ========================================

async function renderPdfPage(pageNum, quote = "") {
  if (!state.pdfDoc) return;

  try {
    state.currentPage = pageNum;

    const page = await state.pdfDoc.getPage(pageNum);

    const viewport = page.getViewport({
      scale: 1.25
    });

    const context = pdfCanvas.getContext("2d");

    pdfCanvas.width = viewport.width;
    pdfCanvas.height = viewport.height;

    pageSurface.style.width = `${viewport.width}px`;
    pageSurface.style.height = `${viewport.height}px`;

    highlightLayer.style.width = `${viewport.width}px`;
    highlightLayer.style.height = `${viewport.height}px`;

    highlightLayer.replaceChildren();

    await page.render({
      canvasContext: context,
      viewport
    }).promise;

    pageIndicator.textContent =
      `Page ${state.currentPage} / ${state.totalPages}`;

    if (quote) {
      await highlightCitation(page, viewport, quote);
    }

  } catch (error) {
    console.error("PDF rendering error:", error);
    alert("Unable to render this PDF page.");
  }
}

// ========================================
// FIND AND HIGHLIGHT CITATION TEXT
// ========================================

function normalizeText(text) {
  return text
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

async function highlightCitation(page, viewport, quote) {
  const textContent = await page.getTextContent();

  const items = textContent.items.filter(
    item => item.str && item.str.trim()
  );

  const records = [];
  let fullText = "";

  items.forEach((item) => {
    const normalized = normalizeText(item.str);

    if (!normalized) return;

    if (fullText.length > 0) {
      fullText += " ";
    }

    const start = fullText.length;
    fullText += normalized;

    records.push({
      item,
      start,
      end: fullText.length
    });
  });

  const searchText = normalizeText(quote);
  const matchStart = fullText.indexOf(searchText);

  if (matchStart === -1) {
    console.warn("Citation quote not found on this page.");
    return;
  }

  const matchEnd = matchStart + searchText.length;

  records.forEach((record) => {
    const overlaps =
      record.start < matchEnd &&
      record.end > matchStart;

    if (!overlaps) return;

    const item = record.item;

    const transform = pdfjsLib.Util.transform(
      viewport.transform,
      item.transform
    );

    const fontHeight = Math.hypot(
      transform[2],
      transform[3]
    );

    const left = transform[4];
    const top = transform[5] - fontHeight;

    const width = item.width * viewport.scale;
    const height = fontHeight * 1.15;

    const highlight = document.createElement("div");

    highlight.className = "pdf-highlight";

    highlight.style.left = `${left}px`;
    highlight.style.top = `${top}px`;
    highlight.style.width = `${width}px`;
    highlight.style.height = `${height}px`;

    highlightLayer.appendChild(highlight);
  });

  // Scroll the PDF to the highlighted text
  const firstHighlight = highlightLayer.firstElementChild;

  if (firstHighlight) {
    firstHighlight.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  }
}

// ========================================
// PDF PAGE CONTROLS
// ========================================

prevPageBtn.addEventListener("click", async () => {
  if (state.currentPage > 1) {
    await renderPdfPage(state.currentPage - 1);
  }
});

nextPageBtn.addEventListener("click", async () => {
  if (state.currentPage < state.totalPages) {
    await renderPdfPage(state.currentPage + 1);
  }
});

// ========================================
// PART 1 BACKEND CONNECTION
// ========================================

async function fetchAnalysisFromBackend() {
  if (!state.uploadedFile) {
    alert("Upload a judgment PDF before requesting analysis.");
    return;
  }

  const formData = new FormData();

  formData.append("role", state.role);
  formData.append("file", state.uploadedFile);

  if (state.role === "citizen") {
    formData.append("language", state.language);
  }

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/analyze`,
      {
        method: "POST",
        body: formData
      }
    );

    if (!response.ok) {
      throw new Error(`Backend error: ${response.status}`);
    }

    const data = await response.json();

    const containerId =
      state.role === "lawyer"
        ? "lawyerPoints"
        : state.role === "student"
          ? "studentPoints"
          : "citizenPoints";

    dashboardTitle.textContent =
      `${state.role} Dashboard`;

    renderPointList(containerId, data.points || []);

  } catch (error) {
    console.error("Backend connection error:", error);

    alert(
      "Could not connect to the backend. Check whether Part 1's server is running."
    );
  }
}

// ========================================
// ASK THE CASE
// ========================================

askBtn.addEventListener("click", async () => {
  const question = askInput.value.trim();

  if (!question) {
    alert("Please enter a question.");
    return;
  }

  if (!state.pdfDoc) {
    alert("Please upload a judgment PDF first.");
    return;
  }

  askBtn.disabled = true;
  askAnswer.textContent = "Finding an answer...";

  if (USE_MOCK) {
    askAnswer.textContent =
      `Mock Answer (${state.role}): Your question "${question}" ` +
      `relates to the judgment. Current PDF page: ${state.currentPage}.`;

    askBtn.disabled = false;
    return;
  }

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/ask`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          question,
          role: state.role,
          language:
            state.role === "citizen"
              ? state.language
              : "en"
        })
      }
    );

    if (!response.ok) {
      throw new Error(`Backend error: ${response.status}`);
    }

    const data = await response.json();

    askAnswer.textContent =
      data.answer || "No answer returned.";

  } catch (error) {
    console.error("Ask the Case error:", error);

    askAnswer.textContent =
      "Unable to get an answer. Please check the backend connection.";

  } finally {
    askBtn.disabled = false;
  }
});

// ========================================
// INITIAL PAGE STATE
// ========================================

loginCitizenLangBox.classList.add("hidden");
citizenLangBox.classList.add("hidden");
workspaceScreen.classList.add("hidden");

console.log("NyayaBrief Part 2 frontend initialized.");
