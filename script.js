// ----- STATE -----
let tasks = JSON.parse(localStorage.getItem('kanban-tasks')) || [];

// ----- DOM REFERENCES -----
const addTaskForm = document.getElementById('addTaskForm');
const taskInput = document.getElementById('taskInput');
const taskPriority = document.getElementById('taskPriority');
const columns = document.querySelectorAll('.task-list');

// ----- SAVE TO LOCALSTORAGE -----
function saveTasks() {
  localStorage.setItem('kanban-tasks', JSON.stringify(tasks));
}

// ----- CREATE A TASK CARD ELEMENT -----
function createTaskCard(task) {
  const card = document.createElement('div');
  card.className = 'task-card';
  card.draggable = true;
  card.dataset.id = task.id;

  card.innerHTML = `
    <p>${task.text}</p>
    <div class="task-footer">
      <span class="priority-badge priority-${task.priority}">${task.priority}</span>
      <button class="delete-btn" title="Delete task">✕</button>
    </div>
  `;

  // Drag events
  card.addEventListener('dragstart', function () {
    card.classList.add('dragging');
  });

  card.addEventListener('dragend', function () {
    card.classList.remove('dragging');
  });

  // Delete button
  card.querySelector('.delete-btn').addEventListener('click', function () {
    tasks = tasks.filter(function (t) {
      return t.id !== task.id;
    });
    saveTasks();
    renderTasks();
  });

  return card;
}

// ----- RENDER ALL TASKS INTO THEIR COLUMNS -----
function renderTasks() {
  columns.forEach(function (column) {
    column.innerHTML = '';
  });

  tasks.forEach(function (task) {
    const columnEl = document.getElementById(task.status + '-list');
    if (columnEl) {
      columnEl.appendChild(createTaskCard(task));
    }
  });
}

// ----- ADD NEW TASK -----
addTaskForm.addEventListener('submit', function (e) {
  e.preventDefault();

  const newTask = {
    id: Date.now().toString(),
    text: taskInput.value.trim(),
    priority: taskPriority.value,
    status: 'todo'
  };

  if (newTask.text === '') return;

  tasks.push(newTask);
  saveTasks();
  renderTasks();

  taskInput.value = '';
  taskPriority.value = 'medium';
});

// ----- DRAG AND DROP ON COLUMNS -----
columns.forEach(function (column) {
  column.addEventListener('dragover', function (e) {
    e.preventDefault();
    column.classList.add('drag-over');
  });

  column.addEventListener('dragleave', function () {
    column.classList.remove('drag-over');
  });

  column.addEventListener('drop', function (e) {
    e.preventDefault();
    column.classList.remove('drag-over');

    const draggingCard = document.querySelector('.dragging');
    if (!draggingCard) return;

    const taskId = draggingCard.dataset.id;
    const newStatus = column.closest('.column').dataset.status;

    tasks = tasks.map(function (task) {
      if (task.id === taskId) {
        task.status = newStatus;
      }
      return task;
    });

    saveTasks();
    renderTasks();
  });
});

// ----- INITIAL RENDER -----
renderTasks();