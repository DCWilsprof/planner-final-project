import express from "express";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

const app = express();
const port = 3000;
const db = new DatabaseSync("planner.db");

db.exec(readFileSync("schema.sql", "utf8"));
app.use(express.json());

function validDate(value) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function getBalance() {
  return db
    .prepare("SELECT points_balance FROM planner_settings WHERE id = 1")
    .get().points_balance;
}

app.get("/api/summary", (req, res) => {
  const totalTasks = db
    .prepare("SELECT COUNT(*) AS count FROM tasks")
    .get().count;
  const completedTasks = db
    .prepare("SELECT COUNT(*) AS count FROM tasks WHERE completed = 1")
    .get().count;
  res.json({
    points: getBalance(),
    totalTasks,
    completedTasks,
    pendingTasks: totalTasks - completedTasks,
  });
});

app.get("/api/tasks", (req, res) => {
  const tasks = db
    .prepare("SELECT * FROM tasks ORDER BY task_date, id")
    .all()
    .map((task) => ({ ...task, completed: Boolean(task.completed) }));
  res.json(tasks);
});

app.post("/api/tasks", (req, res) => {
  const { title, description = "", taskDate } = req.body;
  if (typeof title !== "string" || !title.trim()) {
    return res.status(400).json({ error: "Please enter a task name." });
  }
  if (!validDate(taskDate)) {
    return res.status(400).json({ error: "Please choose a valid task date." });
  }

  const result = db
    .prepare(
      "INSERT INTO tasks (title, description, task_date, points) VALUES (?, ?, ?, ?)",
    )
    .run(title.trim(), String(description).trim(), taskDate, 0);

  const task = db
    .prepare("SELECT * FROM tasks WHERE id = ?")
    .get(Number(result.lastInsertRowid));
  res.status(201).json({ ...task, completed: Boolean(task.completed) });
});

app.patch("/api/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  const task = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);
  if (!task) return res.status(404).json({ error: "Task not found." });
  if (task.completed) {
    return res.status(400).json({ error: "Completed tasks cannot be edited." });
  }

  const title = req.body.title ?? task.title;
  const description = req.body.description ?? task.description;
  const taskDate = req.body.taskDate ?? task.task_date;

  if (typeof title !== "string" || !title.trim()) {
    return res.status(400).json({ error: "Please enter a task name." });
  }
  if (!validDate(taskDate)) {
    return res.status(400).json({ error: "Please choose a valid task date." });
  }

  db.prepare(
    "UPDATE tasks SET title = ?, description = ?, task_date = ? WHERE id = ?",
  ).run(title.trim(), String(description).trim(), taskDate, id);

  const saved = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);
  res.json({ ...saved, completed: Boolean(saved.completed) });
});

app.post("/api/tasks/:id/complete", (req, res) => {
  const id = Number(req.params.id);
  const task = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);

  if (!task) return res.status(404).json({ error: "Task not found." });

  if (task.completed) {
    return res.json({
      message: "This task was already completed.",
      points: getBalance(),
    });
  }

  // Generate a random number of points between 5 and 25.
  const pointsEarned = Math.floor(Math.random() * 21) + 5;

  db.exec("BEGIN IMMEDIATE");

  try {
    db.prepare(
      "UPDATE tasks SET completed = 1, points = ?, completed_at = CURRENT_TIMESTAMP WHERE id = ?",
    ).run(pointsEarned, id);

    db.prepare(
      "UPDATE planner_settings SET points_balance = points_balance + ? WHERE id = 1",
    ).run(pointsEarned);

    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }

  res.json({
    message: `You earned ${pointsEarned} points!`,
    points: getBalance(),
  });
});

app.delete("/api/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  const task = db.prepare("SELECT id FROM tasks WHERE id = ?").get(id);
  if (!task) return res.status(404).json({ error: "Task not found." });
  db.prepare("DELETE FROM tasks WHERE id = ?").run(id);
  res.status(204).end();
});

app.get("/api/rewards", (req, res) => {
  const rewards = db
    .prepare("SELECT * FROM rewards WHERE active = 1 ORDER BY cost, id")
    .all();
  res.json(rewards);
});

app.post("/api/rewards", (req, res) => {
  const { name, description = "", cost, icon = "🎁" } = req.body;
  if (typeof name !== "string" || !name.trim()) {
    return res.status(400).json({ error: "Please enter a reward name." });
  }
  if (
    !Number.isInteger(Number(cost)) ||
    Number(cost) < 1 ||
    Number(cost) > 100000
  ) {
    return res
      .status(400)
      .json({ error: "Reward cost must be a whole number greater than 0." });
  }
  const result = db
    .prepare(
      "INSERT INTO rewards (name, description, cost, icon) VALUES (?, ?, ?, ?)",
    )
    .run(
      name.trim(),
      String(description).trim(),
      Number(cost),
      String(icon).trim() || "🎁",
    );
  const reward = db
    .prepare("SELECT * FROM rewards WHERE id = ?")
    .get(Number(result.lastInsertRowid));
  res.status(201).json(reward);
});

app.post("/api/rewards/:id/purchase", (req, res) => {
  const id = Number(req.params.id);
  const reward = db
    .prepare("SELECT * FROM rewards WHERE id = ? AND active = 1")
    .get(id);
  if (!reward) return res.status(404).json({ error: "Reward not found." });

  db.exec("BEGIN IMMEDIATE");
  try {
    const balance = getBalance();
    if (balance < reward.cost) {
      db.exec("ROLLBACK");
      return res
        .status(400)
        .json({ error: "You do not have enough points for this reward." });
    }

    db.prepare(
      "UPDATE planner_settings SET points_balance = points_balance - ? WHERE id = 1",
    ).run(reward.cost);
    db.prepare(
      "INSERT INTO purchases (reward_id, reward_name, points_spent) VALUES (?, ?, ?)",
    ).run(reward.id, reward.name, reward.cost);
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }

  res.status(201).json({
    message: `You redeemed ${reward.name}!`,
    points: getBalance(),
  });
});

app.get("/api/purchases", (req, res) => {
  const purchases = db
    .prepare(
      `
      SELECT purchases.*, rewards.icon, rewards.description
      FROM purchases
      JOIN rewards ON purchases.reward_id = rewards.id
      ORDER BY purchases.purchased_at DESC, purchases.id DESC
    `,
    )
    .all();

  res.json(purchases);
});

app.get("/api/holidays/:year", async (req, res) => {
  const year = Number(req.params.year);

  if (!Number.isInteger(year) || year < 1900 || year > 2100) {
    return res.status(400).json({ error: "Invalid year." });
  }

  try {
    const response = await fetch(
      `https://date.nager.at/api/v3/PublicHolidays/${year}/US`,
      { signal: AbortSignal.timeout(5000) },
    );

    if (!response.ok) {
      throw new Error("Could not retrieve holidays.");
    }

    const holidays = await response.json();

    res.json(holidays);
  } catch (error) {
    console.error("Holiday API error:", error.message);
    res.status(503).json({ error: "Holiday information is unavailable." });
  }
});

app.listen(port, () => {
  console.log(`Planner API running at http://localhost:${port}`);
});
