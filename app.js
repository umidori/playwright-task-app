const express = require("express");
const path = require("path");

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

let nextId = 3;

let tasks = [
  {
    id: 1,
    title: "Playwrightを勉強する",
    priority: "normal",
    completed: false,
  },
  {
    id: 2,
    title: "GitHub Actionsを作る",
    priority: "high",
    completed: false,
  },
];

/**
 * テストごとにデータを初期化するための関数。
 */
function resetTasks() {
  nextId = 3;

  tasks = [
    {
      id: 1,
      title: "Playwrightを勉強する",
      priority: "normal",
      completed: false,
    },
    {
      id: 2,
      title: "GitHub Actionsを作る",
      priority: "high",
      completed: false,
    },
  ];
}

app.get("/api/tasks", (req, res) => {
  res.json(tasks);
});

app.post("/api/tasks", (req, res) => {
  const title = typeof req.body.title === "string" ? req.body.title.trim() : "";

  const priority = req.body.priority;

  if (!title) {
    return res.status(400).json({
      message: "タスク名を入力してください。",
    });
  }

  const allowedPriorities = ["low", "normal", "high"];

  if (!allowedPriorities.includes(priority)) {
    return res.status(400).json({
      message: "優先度が不正です。",
    });
  }

  const duplicate = tasks.some(
    (task) => task.title.toLowerCase() === title.toLowerCase(),
  );

  if (duplicate) {
    return res.status(409).json({
      message: "同じ名前のタスクが既に存在します。",
    });
  }

  const task = {
    id: nextId++,
    title,
    priority,
    completed: false,
  };

  tasks.push(task);

  res.status(201).json(task);
});

app.patch("/api/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  const task = tasks.find((item) => item.id === id);

  if (!task) {
    return res.status(404).json({
      message: "タスクが見つかりません。",
    });
  }

  if (typeof req.body.completed !== "boolean") {
    return res.status(400).json({
      message: "completedには真偽値を指定してください。",
    });
  }

  task.completed = req.body.completed;

  res.json(task);
});

app.delete("/api/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = tasks.findIndex((item) => item.id === id);

  if (index === -1) {
    return res.status(404).json({
      message: "タスクが見つかりません。",
    });
  }

  tasks.splice(index, 1);

  res.status(204).send();
});

/*
 * Playwrightのテスト用です。
 * 本番アプリで、このようなAPIを無認証で公開してはいけません。
 */
app.post("/api/test/reset", (req, res) => {
  if (process.env.NODE_ENV !== "test") {
    return res.status(404).json({
      message: "Not Found",
    });
  }

  resetTasks();

  res.status(204).send();
});

app.listen(port, () => {
  console.log(`Task app started: http://127.0.0.1:${port}`);
});
