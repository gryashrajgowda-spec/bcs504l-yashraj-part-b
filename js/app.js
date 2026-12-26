const STORAGE_KEY = "yashraj_4pm24cs044_diary_navy_v1";

let entries = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

const form = document.getElementById("diaryForm");
const editIdInput = document.getElementById("editId");
const weekInput = document.getElementById("week");
const startDateInput = document.getElementById("startDate");
const endDateInput = document.getElementById("endDate");
const poInput = document.getElementById("po");
const activitiesInput = document.getElementById("activities");
const formTitle = document.getElementById("formTitle");
const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");

const progressText = document.getElementById("progressText");
const progressFill = document.getElementById("progressFill");
const searchInput = document.getElementById("searchInput");
const poFilter = document.getElementById("poFilter");
const exportJsonBtn = document.getElementById("exportJsonBtn");
const exportCsvBtn = document.getElementById("exportCsvBtn");
const entriesBody = document.getElementById("entriesBody");
const emptyState = document.getElementById("emptyState");

function saveEntries() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function escapeHTML(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function updateProgress() {
  const uniqueWeeks = new Set(entries.map((e) => Number(e.week))).size;
  const clamped = Math.min(uniqueWeeks, 15);
  const pct = Math.round((clamped / 15) * 100);
  progressText.textContent = `${clamped} / 15 Weeks Completed (${pct}%)`;
  progressFill.style.width = `${pct}%`;
}

function resetForm() {
  form.reset();
  editIdInput.value = "";
  formTitle.textContent = "Add Weekly Entry";
  submitBtn.textContent = "Add Entry";
  cancelBtn.style.display = "none";
}

function renderEntries() {
  updateProgress();

  const query = searchInput.value.trim().toLowerCase();
  const selectedPO = poFilter.value;

  const filtered = entries
    .filter((entry) => {
      const matchesPO = selectedPO === "all" || entry.po === selectedPO;
      const matchesQuery =
        entry.activities.toLowerCase().includes(query) ||
        String(entry.week).includes(query) ||
        entry.po.toLowerCase().includes(query);
      return matchesPO && matchesQuery;
    })
    .sort((a, b) => a.week - b.week);

  if (filtered.length === 0) {
    entriesBody.innerHTML = "";
    emptyState.style.display = "block";
    return;
  }

  emptyState.style.display = "none";
  entriesBody.innerHTML = filtered
    .map(
      (entry) => `
      <tr>
        <td><strong>Week ${entry.week}</strong></td>
        <td>${escapeHTML(entry.startDate)}<br><small style="color:#64748b;">to ${escapeHTML(entry.endDate)}</small></td>
        <td>${escapeHTML(entry.activities)}</td>
        <td><span class="po-badge">${escapeHTML(entry.po)}</span></td>
        <td>
          <div class="action-btns">
            <button type="button" class="action-btn" onclick="editEntry(${entry.id})">Edit</button>
            <button type="button" class="action-btn delete" onclick="deleteEntry(${entry.id})">Delete</button>
          </div>
        </td>
      </tr>
    `
    )
    .join("");
}

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const week = parseInt(weekInput.value, 10);
  const startDate = startDateInput.value;
  const endDate = endDateInput.value;
  const po = poInput.value;
  const activities = activitiesInput.value.trim();
  const editId = editIdInput.value;

  if (!week || !startDate || !endDate || !po || !activities) return;

  if (endDate < startDate) {
    alert("End Date cannot be earlier than Start Date.");
    return;
  }

  if (editId) {
    entries = entries.map((item) =>
      String(item.id) === editId
        ? { ...item, week, startDate, endDate, po, activities }
        : item
    );
  } else {
    entries.push({
      id: Date.now(),
      week,
      startDate,
      endDate,
      po,
      activities
    });
  }

  saveEntries();
  resetForm();
  renderEntries();
});

window.editEntry = function (id) {
  const target = entries.find((item) => item.id === id);
  if (!target) return;

  editIdInput.value = target.id;
  weekInput.value = target.week;
  startDateInput.value = target.startDate;
  endDateInput.value = target.endDate;
  poInput.value = target.po;
  activitiesInput.value = target.activities;

  formTitle.textContent = "Edit Weekly Entry";
  submitBtn.textContent = "Update Entry";
  cancelBtn.style.display = "inline-block";
  weekInput.focus();
};

window.deleteEntry = function (id) {
  if (!confirm("Delete this weekly entry?")) return;
  entries = entries.filter((item) => item.id !== id);
  saveEntries();
  if (editIdInput.value === String(id)) resetForm();
  renderEntries();
};

function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

exportJsonBtn.addEventListener("click", () => {
  if (entries.length === 0) {
    alert("No entries to export.");
    return;
  }
  downloadFile(
    "4PM24CS044_internship_diary.json",
    JSON.stringify(entries, null, 2),
    "application/json"
  );
});

exportCsvBtn.addEventListener("click", () => {
  if (entries.length === 0) {
    alert("No entries to export.");
    return;
  }
  const header = ["Week", "Start Date", "End Date", "PO", "Activities"];
  const rows = entries.map((e) => [
    e.week,
    e.startDate,
    e.endDate,
    e.po,
    `"${String(e.activities).replace(/"/g, '""')}"`
  ]);
  const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
  downloadFile("4PM24CS044_internship_diary.csv", csv, "text/csv;charset=utf-8;");
});

cancelBtn.addEventListener("click", resetForm);
searchInput.addEventListener("input", renderEntries);
poFilter.addEventListener("change", renderEntries);

renderEntries();