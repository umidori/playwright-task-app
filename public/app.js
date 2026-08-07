const form = document.querySelector("#task-form");
const titleInput = document.querySelector("#task-title");
const prioritySelect = document.querySelector("#task-priority");
const unfinishedOnly = document.querySelector("#unfinished-only");
const taskList = document.querySelector("#task-list");
const taskCount = document.querySelector("#task-count");
const errorMessage = document.querySelector("#error-message");

let tasks = [];

const priorityLabels = {
  low: "低",
  normal: "普通",
  high: "高",
};

async function request(url, options = {}) {
  const response = await fetch(url, options);

  if (!response.ok) {
    let message = "処理に失敗しました。";

    try {
      const body = await response.json();

      if (body.message) {
        message = body.message;
      }
    } catch {
      // JSONでないエラー応答の場合は既定メッセージを使う
    }

    throw new Error(message);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

async function loadTasks() {
  tasks = await request("/api/tasks");
  renderTasks();
}

function renderTasks() {
  taskList.replaceChildren();

  const visibleTasks = unfinishedOnly.checked
    ? tasks.filter((task) => !task.completed)
    : tasks;

  for (const task of visibleTasks) {
    const item = document.createElement("li");
    item.dataset.taskId = String(task.id);

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `${task.title}を完了にする`);

    checkbox.addEventListener("change", async () => {
      clearError();

      try {
        await request(`/api/tasks/${task.id}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            completed: checkbox.checked,
          }),
        });

        await loadTasks();
      } catch (error) {
        checkbox.checked = !checkbox.checked;
        showError(error.message);
      }
    });

    const title = document.createElement("span");
    title.className = "task-title";
    title.textContent = task.title;

    if (task.completed) {
      title.classList.add("completed");
    }

    const priority = document.createElement("span");
    priority.className = `priority priority-${task.priority}`;
    priority.textContent = priorityLabels[task.priority];

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "削除";
    deleteButton.setAttribute("aria-label", `${task.title}を削除`);

    deleteButton.addEventListener("click", async () => {
      clearError();

      try {
        await request(`/api/tasks/${task.id}`, {
          method: "DELETE",
        });

        await loadTasks();
      } catch (error) {
        showError(error.message);
      }
    });

    item.append(checkbox, title, priority, deleteButton);

    taskList.append(item);
  }

  const completedCount = tasks.filter((task) => task.completed).length;

  //taskCount.textContent = `全${tasks.length}件・完了${completedCount}件`;
  taskCount.textContent = `${tasks.length} tasks`;
}

function showError(message) {
  errorMessage.textContent = message;
}

function clearError() {
  errorMessage.textContent = "";
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearError();

  try {
    await request("/api/tasks", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: titleInput.value,
        priority: prioritySelect.value,
      }),
    });

    titleInput.value = "";
    prioritySelect.value = "normal";

    await loadTasks();

    titleInput.focus();
  } catch (error) {
    showError(error.message);
  }
});

unfinishedOnly.addEventListener("change", renderTasks);

loadTasks().catch((error) => {
  showError(error.message);
});
