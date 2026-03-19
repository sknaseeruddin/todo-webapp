const taskInput = document.getElementById("taskInput");
const taskDateTime = document.getElementById("taskDateTime");
const addTaskBtn = document.getElementById("addTaskBtn");
const message = document.getElementById("message");
const pendingList = document.getElementById("pendingList");
const completedList = document.getElementById("completedList");
const totalTasks = document.getElementById("totalTasks");
const pendingTasks = document.getElementById("pendingTasks");
const completedTasks = document.getElementById("completedTasks");
const searchInput = document.getElementById("searchInput");
const filterSelect = document.getElementById("filterSelect");
const clearAllBtn = document.getElementById("clearAllBtn");
const themeToggle = document.getElementById("themeToggle");

const editModal = document.getElementById("editModal");
const editTaskInput = document.getElementById("editTaskInput");
const editTaskDateTime = document.getElementById("editTaskDateTime");
const saveEditBtn = document.getElementById("saveEditBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");

let tasks = JSON.parse(localStorage.getItem("taskflow_tasks")) || [];
let currentEditId = null;
let deletedTask = null;
let deletedTaskTimeout = null;

const savedTheme = localStorage.getItem("taskflow_theme");
if (savedTheme === "light") {
  document.body.classList.add("light-mode");
  themeToggle.textContent = "☀️ Light Mode";
}

function saveTasks() {
  localStorage.setItem("taskflow_tasks", JSON.stringify(tasks));
}

function showMessage(text, color = "#86efac") {
  message.textContent = text;
  message.style.color = color;
  setTimeout(() => {
    message.textContent = "";
  }, 2500);
}

function formatDate(dateValue) {
  if (!dateValue) return "No deadline added";
  const date = new Date(dateValue);
  return date.toLocaleString();
}

function updateSummary() {
  totalTasks.textContent = tasks.length;
  pendingTasks.textContent = tasks.filter((task) => !task.completed).length;
  completedTasks.textContent = tasks.filter((task) => task.completed).length;
}

function getFilteredTasks() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  const filterValue = filterSelect.value;

  return tasks.filter((task) => {
    const matchesSearch = task.text.toLowerCase().includes(searchTerm);

    if (filterValue === "pending") {
      return matchesSearch && !task.completed;
    }

    if (filterValue === "completed") {
      return matchesSearch && task.completed;
    }

    return matchesSearch;
  });
}

function createTaskHTML(task) {
  const actionButtons = task.completed
    ? `
      <button class="action-btn undo-btn" onclick="toggleTask('${task.id}')">Undo</button>
      <button class="action-btn delete-btn" onclick="deleteTask('${task.id}')">Delete</button>
    `
    : `
      <button class="action-btn complete-btn" onclick="toggleTask('${task.id}')">Complete</button>
      <button class="action-btn edit-btn" onclick="openEditModal('${task.id}')">Edit</button>
      <button class="action-btn delete-btn" onclick="deleteTask('${task.id}')">Delete</button>
    `;

  return `
    <div class="task-item">
      <div class="task-top">
        <div>
          <div class="task-title">${task.text}</div>
          <div class="task-date">${formatDate(task.dateTime)}</div>
        </div>
      </div>
      <div class="task-actions">
        ${actionButtons}
      </div>
    </div>
  `;
}

function renderTasks() {
  const filteredTasks = getFilteredTasks();

  const pending = filteredTasks.filter((task) => !task.completed);
  const completed = filteredTasks.filter((task) => task.completed);

  pendingList.innerHTML = pending.length
    ? pending.map(createTaskHTML).join("")
    : `<div class="empty-state">No pending tasks found.</div>`;

  completedList.innerHTML = completed.length
    ? completed.map(createTaskHTML).join("")
    : `<div class="empty-state">No completed tasks found.</div>`;

  updateSummary();
}

function addTask() {
  const text = taskInput.value.trim();
  const dateTime = taskDateTime.value;

  if (!text) {
    showMessage("Please enter a task first.", "#fca5a5");
    return;
  }

  const newTask = {
    id: Date.now().toString(),
    text,
    dateTime,
    completed: false,
  };

  tasks.unshift(newTask);
  saveTasks();
  renderTasks();

  taskInput.value = "";
  taskDateTime.value = "";

  showMessage("Task added successfully.");
}

function toggleTask(id) {
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );

  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  const taskToDelete = tasks.find((task) => task.id === id);
  if (!taskToDelete) return;

  deletedTask = taskToDelete;
  tasks = tasks.filter((task) => task.id !== id);

  saveTasks();
  renderTasks();

  showMessage("Task deleted. You can undo it in 5 seconds.", "#fcd34d");

  clearTimeout(deletedTaskTimeout);
  deletedTaskTimeout = setTimeout(() => {
    deletedTask = null;
  }, 5000);

  const undoButton = document.createElement("button");
  undoButton.textContent = "Undo Delete";
  undoButton.className = "action-btn undo-btn";
  undoButton.style.marginTop = "10px";

  undoButton.onclick = () => {
    if (deletedTask) {
      tasks.unshift(deletedTask);
      deletedTask = null;
      clearTimeout(deletedTaskTimeout);
      saveTasks();
      renderTasks();
      showMessage("Deleted task restored.");
    }
    undoButton.remove();
  };

  message.appendChild(document.createElement("br"));
  message.appendChild(undoButton);
}

function openEditModal(id) {
  const task = tasks.find((item) => item.id === id);
  if (!task) return;

  currentEditId = id;
  editTaskInput.value = task.text;
  editTaskDateTime.value = task.dateTime || "";
  editModal.classList.remove("hidden");
}

function closeEditModal() {
  currentEditId = null;
  editModal.classList.add("hidden");
  editTaskInput.value = "";
  editTaskDateTime.value = "";
}

function saveEditedTask() {
  const updatedText = editTaskInput.value.trim();
  const updatedDateTime = editTaskDateTime.value;

  if (!updatedText) {
    alert("Task cannot be empty.");
    return;
  }

  tasks = tasks.map((task) =>
    task.id === currentEditId
      ? { ...task, text: updatedText, dateTime: updatedDateTime }
      : task
  );

  saveTasks();
  renderTasks();
  closeEditModal();
  showMessage("Task updated successfully.");
}

function clearAllTasks() {
  if (!tasks.length) {
    showMessage("No tasks to clear.", "#fca5a5");
    return;
  }

  const confirmed = confirm("Are you sure you want to delete all tasks?");
  if (!confirmed) return;

  tasks = [];
  saveTasks();
  renderTasks();
  showMessage("All tasks cleared.");
}

function toggleTheme() {
  document.body.classList.toggle("light-mode");
  const isLight = document.body.classList.contains("light-mode");

  themeToggle.textContent = isLight ? "☀️ Light Mode" : "🌙 Dark Mode";
  localStorage.setItem("taskflow_theme", isLight ? "light" : "dark");
}

addTaskBtn.addEventListener("click", addTask);

taskInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addTask();
});

searchInput.addEventListener("input", renderTasks);
filterSelect.addEventListener("change", renderTasks);
clearAllBtn.addEventListener("click", clearAllTasks);
themeToggle.addEventListener("click", toggleTheme);
saveEditBtn.addEventListener("click", saveEditedTask);
cancelEditBtn.addEventListener("click", closeEditModal);

editModal.addEventListener("click", (e) => {
  if (e.target === editModal) {
    closeEditModal();
  }
});

renderTasks();

window.toggleTask = toggleTask;
window.deleteTask = deleteTask;
window.openEditModal = openEditModal;