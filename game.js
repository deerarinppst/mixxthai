const matchWords = [
  { word: "เมือง", group: "แม่กง", icon: "🏰", clue: "เมือง", spell: ["ม", "เอือ", "ง"], read: "มอ + เอือ + งอ = เมือง" },
  { word: "เหลือง", group: "แม่กง", icon: "🟡", clue: "สีเหลือง", spell: ["หล", "เอือ", "ง"], read: "หลอ + เอือ + งอ = เหลือง" },
  { word: "เชื่อม", group: "แม่กม", icon: "🔗", clue: "เชื่อม", spell: ["ช", "เอือ", "ม"], read: "ชอ + เอือ + มอ + ไม้เอก = เชื่อม" },
  { word: "เสื่อม", group: "แม่กม", icon: "⬇️", clue: "เสื่อมลง", spell: ["ส", "เอือ", "ม"], read: "สอ + เอือ + มอ + ไม้เอก = เสื่อม" },
  { word: "เหนื่อย", group: "แม่เกย", icon: "😮‍💨", clue: "เหนื่อย", spell: ["หน", "เอือ", "ย"], read: "หนอ + เอือ + ยอ + ไม้เอก = เหนื่อย" },
  { word: "เมื่อย", group: "แม่เกย", icon: "🦵", clue: "เมื่อย", spell: ["ม", "เอือ", "ย"], read: "มอ + เอือ + ยอ + ไม้เอก = เมื่อย" }
];

const sortWords = [
  { word: "เอื้อม", group: "แม่กม" },
  { word: "เลื้อย", group: "แม่เกย" },
  { word: "เปื่อย", group: "แม่เกย" },
  { word: "เคือง", group: "แม่กง" },
  { word: "เขื่อง", group: "แม่กง" },
  { word: "เฟือง", group: "แม่กง" },
  { word: "เชื่อง", group: "แม่กง" },
  { word: "เบื้อง", group: "แม่กง" }
];

const groups = ["แม่กง", "แม่กม", "แม่เกย"];
const pictureGrid = document.querySelector("#pictureGrid");
const wordBank = document.querySelector("#wordBank");
const gateRow = document.querySelector("#gateRow");
const sortBank = document.querySelector("#sortBank");
const scoreEl = document.querySelector("#score");
const gemsEl = document.querySelector("#gems");
const toast = document.querySelector("#toast");
const spellModal = document.querySelector("#spellModal");
const spellTitle = document.querySelector("#spellTitle");
const spellFormula = document.querySelector("#spellFormula");
const spellRead = document.querySelector("#spellRead");
const spellClose = document.querySelector("#spellClose");
const groupModal = document.querySelector("#groupModal");
const groupSummary = document.querySelector("#groupSummary");
const groupClose = document.querySelector("#groupClose");

let selectedMatchWord = null;
let selectedSortWord = null;
let draggedMatchWord = null;
let draggedSortWord = null;
let pointerDrag = null;
let gatePointerDrag = null;
let score = 125;
let gems = 8;
let completedMatches = 0;
let completedSorts = 0;
let sortSummaryShown = false;

function shuffle(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

function render() {
  pictureGrid.innerHTML = "";
  wordBank.innerHTML = "";
  gateRow.innerHTML = "";
  sortBank.innerHTML = "";
  selectedMatchWord = null;
  selectedSortWord = null;
  completedMatches = 0;
  completedSorts = 0;
  sortSummaryShown = false;
  closeGroupPopup();

  shuffle(matchWords).forEach((item) => {
    const card = document.createElement("div");
    card.className = "picture-card";
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-label", `ช่องวางคำสำหรับภาพ${item.clue}`);
    card.dataset.answer = item.word;
    card.dataset.spell = JSON.stringify(item.spell);
    card.dataset.read = item.read;
    card.innerHTML = `<span class="pic">${item.icon}</span><span class="answer-slot">ลากคำมาวาง</span>`;
    card.addEventListener("dragover", allowDrop);
    card.addEventListener("dragenter", () => card.classList.add("drop-ready"));
    card.addEventListener("dragleave", () => card.classList.remove("drop-ready"));
    card.addEventListener("drop", (event) => dropMatchWord(event, card));
    pictureGrid.appendChild(card);
  });

  shuffle(matchWords).forEach((item) => {
    const chip = document.createElement("button");
    chip.className = "word-chip";
    chip.type = "button";
    chip.draggable = true;
    chip.textContent = item.word;
    chip.dataset.word = item.word;
    chip.addEventListener("dragstart", (event) => startNativeDrag(event, chip));
    chip.addEventListener("dragend", () => clearDragState());
    chip.addEventListener("pointerdown", (event) => startPointerDrag(event, chip));
    wordBank.appendChild(chip);
  });

  groups.forEach((group) => {
    const gate = document.createElement("button");
    gate.className = "gate";
    gate.type = "button";
    gate.dataset.group = group;
    gate.innerHTML = `<h3>${group}</h3><div class="gate-door"></div><span class="gate-count">0</span>`;
    gate.addEventListener("dragover", allowGateDrop);
    gate.addEventListener("dragenter", () => gate.classList.add("drop-ready"));
    gate.addEventListener("dragleave", () => gate.classList.remove("drop-ready"));
    gate.addEventListener("drop", (event) => dropSortWord(event, gate));
    gateRow.appendChild(gate);
  });

  shuffle(sortWords).forEach((item) => {
    const chip = document.createElement("button");
    chip.className = "sort-chip";
    chip.type = "button";
    chip.draggable = true;
    chip.textContent = item.word;
    chip.dataset.word = item.word;
    chip.dataset.group = item.group;
    chip.addEventListener("dragstart", (event) => startGateNativeDrag(event, chip));
    chip.addEventListener("dragend", () => clearGateDragState());
    chip.addEventListener("pointerdown", (event) => startGatePointerDrag(event, chip));
    sortBank.appendChild(chip);
  });
}

function startNativeDrag(event, chip) {
  if (chip.classList.contains("done")) return;
  draggedMatchWord = chip;
  chip.classList.add("dragging");
  event.dataTransfer.setData("text/plain", chip.dataset.word);
  event.dataTransfer.effectAllowed = "move";
}

function allowDrop(event) {
  event.preventDefault();
  event.dataTransfer.dropEffect = "move";
}

function dropMatchWord(event, card) {
  event.preventDefault();
  card.classList.remove("drop-ready");
  placeMatchWord(draggedMatchWord, card);
  clearDragState();
}

function placeMatchWord(chip, card) {
  if (card.classList.contains("done")) return;
  if (!chip || chip.classList.contains("done")) {
    showToast("ลากคำมาวางในช่องว่างนะ");
    return;
  }

  if (chip.dataset.word === card.dataset.answer) {
    card.classList.add("done", "correct");
    chip.classList.add("done");
    chip.draggable = false;
    card.querySelector(".answer-slot").textContent = chip.dataset.word;
    completedMatches += 1;
    addReward(5, completedMatches % 3 === 0 ? 1 : 0);
    showToast("วางถูกต้อง เก่งมาก!");
    showSpellPopup(chip.dataset.word, JSON.parse(card.dataset.spell), card.dataset.read);
    checkFinished();
  } else {
    card.classList.add("wrong");
    setTimeout(() => card.classList.remove("wrong"), 500);
    showToast("ยังไม่ตรงภาพ ลากไปลองช่องอื่นได้เลย");
  }
}

function startPointerDrag(event, chip) {
  if (chip.classList.contains("done")) return;
  if (event.pointerType === "mouse" && event.button !== 0) return;

  const rect = chip.getBoundingClientRect();
  pointerDrag = {
    chip,
    pointerId: event.pointerId,
    offsetX: event.clientX - rect.left,
    offsetY: event.clientY - rect.top,
    width: rect.width,
    height: rect.height,
    ghost: null
  };
  draggedMatchWord = chip;
  chip.setPointerCapture?.(event.pointerId);
  chip.classList.add("dragging");
  event.preventDefault();
}

function movePointerDrag(event) {
  if (!pointerDrag || event.pointerId !== pointerDrag.pointerId) return;
  if (!pointerDrag.ghost) {
    pointerDrag.ghost = pointerDrag.chip.cloneNode(true);
    pointerDrag.ghost.className = "drag-ghost";
    pointerDrag.ghost.style.width = `${pointerDrag.width}px`;
    pointerDrag.ghost.style.height = `${pointerDrag.height}px`;
    document.body.appendChild(pointerDrag.ghost);
  }

  pointerDrag.ghost.style.left = `${event.clientX - pointerDrag.offsetX}px`;
  pointerDrag.ghost.style.top = `${event.clientY - pointerDrag.offsetY}px`;

  document.querySelectorAll(".picture-card.drop-ready").forEach((el) => el.classList.remove("drop-ready"));
  pointerDrag.ghost.style.pointerEvents = "none";
  const target = document.elementFromPoint(event.clientX, event.clientY)?.closest(".picture-card");
  if (target && !target.classList.contains("done")) target.classList.add("drop-ready");
  event.preventDefault();
}

function endPointerDrag(event) {
  if (!pointerDrag || event.pointerId !== pointerDrag.pointerId) return;

  const chip = pointerDrag.chip;
  const ghost = pointerDrag.ghost;
  if (ghost) ghost.remove();
  document.querySelectorAll(".picture-card.drop-ready").forEach((el) => el.classList.remove("drop-ready"));

  const target = document.elementFromPoint(event.clientX, event.clientY)?.closest(".picture-card");
  if (target) placeMatchWord(chip, target);

  clearDragState();
  pointerDrag = null;
  event.preventDefault();
}

function clearDragState() {
  draggedMatchWord = null;
  document.querySelectorAll(".word-chip").forEach((el) => el.classList.remove("dragging"));
  document.querySelectorAll(".picture-card.drop-ready").forEach((el) => el.classList.remove("drop-ready"));
}

function startGateNativeDrag(event, chip) {
  if (chip.classList.contains("done")) return;
  draggedSortWord = chip;
  chip.classList.add("dragging");
  event.dataTransfer.setData("text/plain", chip.dataset.word);
  event.dataTransfer.effectAllowed = "move";
}

function allowGateDrop(event) {
  event.preventDefault();
  event.dataTransfer.dropEffect = "move";
}

function dropSortWord(event, gate) {
  event.preventDefault();
  gate.classList.remove("drop-ready");
  placeSortWord(draggedSortWord, gate);
  clearGateDragState();
}

function placeSortWord(chip, gate) {
  if (!chip || chip.classList.contains("done")) {
    showToast("ลากคำไปวางที่ประตูแม่สะกดนะ");
    return;
  }

  if (chip.dataset.group === gate.dataset.group) {
    chip.classList.add("done");
    chip.draggable = false;
    chip.classList.remove("selected");
    gate.classList.add("correct");
    const count = gate.querySelector(".gate-count");
    count.textContent = Number(count.textContent) + 1;
    completedSorts += 1;
    addReward(7, completedSorts % 2 === 0 ? 1 : 0);
    showToast("เข้าประตูถูกแล้ว!");
    showGroupPopupIfComplete();
    checkFinished();
  } else {
    gate.classList.add("wrong");
    setTimeout(() => gate.classList.remove("wrong"), 500);
    showToast("ประตูนี้ยังไม่ใช่แม่สะกดของคำนี้ ลองใหม่ได้เลย");
  }
}

function startGatePointerDrag(event, chip) {
  if (chip.classList.contains("done")) return;
  if (event.pointerType === "mouse" && event.button !== 0) return;

  const rect = chip.getBoundingClientRect();
  gatePointerDrag = {
    chip,
    pointerId: event.pointerId,
    offsetX: event.clientX - rect.left,
    offsetY: event.clientY - rect.top,
    width: rect.width,
    height: rect.height,
    ghost: null
  };
  draggedSortWord = chip;
  chip.setPointerCapture?.(event.pointerId);
  chip.classList.add("dragging");
  event.preventDefault();
}

function moveGatePointerDrag(event) {
  if (!gatePointerDrag || event.pointerId !== gatePointerDrag.pointerId) return;
  if (!gatePointerDrag.ghost) {
    gatePointerDrag.ghost = gatePointerDrag.chip.cloneNode(true);
    gatePointerDrag.ghost.className = "drag-ghost";
    gatePointerDrag.ghost.style.width = `${gatePointerDrag.width}px`;
    gatePointerDrag.ghost.style.height = `${gatePointerDrag.height}px`;
    document.body.appendChild(gatePointerDrag.ghost);
  }

  gatePointerDrag.ghost.style.left = `${event.clientX - gatePointerDrag.offsetX}px`;
  gatePointerDrag.ghost.style.top = `${event.clientY - gatePointerDrag.offsetY}px`;

  document.querySelectorAll(".gate.drop-ready").forEach((el) => el.classList.remove("drop-ready"));
  gatePointerDrag.ghost.style.pointerEvents = "none";
  const target = document.elementFromPoint(event.clientX, event.clientY)?.closest(".gate");
  if (target) target.classList.add("drop-ready");
  event.preventDefault();
}

function endGatePointerDrag(event) {
  if (!gatePointerDrag || event.pointerId !== gatePointerDrag.pointerId) return;

  const chip = gatePointerDrag.chip;
  const ghost = gatePointerDrag.ghost;
  if (ghost) ghost.remove();
  document.querySelectorAll(".gate.drop-ready").forEach((el) => el.classList.remove("drop-ready"));

  const target = document.elementFromPoint(event.clientX, event.clientY)?.closest(".gate");
  if (target) placeSortWord(chip, target);

  clearGateDragState();
  gatePointerDrag = null;
  event.preventDefault();
}

function clearGateDragState() {
  draggedSortWord = null;
  document.querySelectorAll(".sort-chip").forEach((el) => el.classList.remove("dragging"));
  document.querySelectorAll(".gate.drop-ready").forEach((el) => el.classList.remove("drop-ready"));
}

function showSpellPopup(word, parts, readText) {
  spellTitle.textContent = word;
  spellFormula.innerHTML = parts.map((part) => `<span>${part}</span>`).join("<b>+</b>");
  spellRead.textContent = readText;
  spellModal.classList.add("show");
  spellModal.setAttribute("aria-hidden", "false");
}

function closeSpellPopup() {
  spellModal.classList.remove("show");
  spellModal.setAttribute("aria-hidden", "true");
}

function showGroupPopupIfComplete() {
  if (sortSummaryShown || completedSorts !== sortWords.length) return;
  sortSummaryShown = true;
  groupSummary.innerHTML = groups.map((group) => {
    const items = sortWords
      .filter((item) => item.group === group)
      .map((item) => `<span>${item.word}</span>`)
      .join("");

    return `
      <section class="group-summary-card">
        <h3>${group}</h3>
        <div>${items}</div>
      </section>
    `;
  }).join("");
  groupModal.classList.add("show");
  groupModal.setAttribute("aria-hidden", "false");
}

function closeGroupPopup() {
  groupModal.classList.remove("show");
  groupModal.setAttribute("aria-hidden", "true");
}

function addReward(points, gemCount) {
  score += points;
  gems += gemCount;
  scoreEl.textContent = score;
  gemsEl.textContent = gems;
}

let toastTimer;
function showToast(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("show");
  toastTimer = setTimeout(() => toast.classList.remove("show"), 1800);
}

function checkFinished() {
  if (completedMatches === matchWords.length && completedSorts === sortWords.length) {
    showToast("ผ่านด่านสระเอือครบแล้ว รับมงกุฎเจ้าหญิงได้เลย!");
    document.querySelectorAll(".level.locked")[0]?.classList.remove("locked");
  }
}

document.querySelector("#resetGame").addEventListener("click", () => {
  score = 125;
  gems = 8;
  scoreEl.textContent = score;
  gemsEl.textContent = gems;
  render();
  showToast("เริ่มด่านใหม่แล้ว");
});

document.querySelector("#playAgainBtn").addEventListener("click", () => {
  render();
  showToast("พร้อมเล่นอีกครั้ง!");
});

document.querySelector("#reviewBtn").addEventListener("click", () => {
  showToast("แม่กง: เคือง เขื่อง เฟือง เชื่อง เบื้อง | แม่กม: เอื้อม | แม่เกย: เลื้อย เปื่อย");
});

spellClose.addEventListener("click", closeSpellPopup);
spellModal.addEventListener("click", (event) => {
  if (event.target === spellModal) closeSpellPopup();
});
groupClose.addEventListener("click", closeGroupPopup);
groupModal.addEventListener("click", (event) => {
  if (event.target === groupModal) closeGroupPopup();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeSpellPopup();
    closeGroupPopup();
  }
});

render();

document.addEventListener("pointermove", movePointerDrag);
document.addEventListener("pointerup", endPointerDrag);
document.addEventListener("pointercancel", endPointerDrag);
document.addEventListener("pointermove", moveGatePointerDrag);
document.addEventListener("pointerup", endGatePointerDrag);
document.addEventListener("pointercancel", endGatePointerDrag);
