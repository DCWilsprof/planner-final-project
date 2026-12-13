import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

const db = new DatabaseSync("planner.db");
db.exec(readFileSync("schema.sql", "utf8"));

const count = db.prepare("SELECT COUNT(*) AS count FROM rewards").get().count;

if (count === 0) {
  const insert = db.prepare(
    "INSERT INTO rewards (name, description, cost, icon) VALUES (?, ?, ?, ?)"
  );

  insert.run("Pick the movie", "Choose a movie for a movie night.", 40, "🎬");
  insert.run("Choose dinner", "Pick what to have for dinner.", 60, "🍕");
  insert.run("Game time", "Enjoy an extra gaming session.", 75, "🎮");
  insert.run("Creative break", "Set aside time for a favorite creative activity.", 50, "🎨");
}

console.log("Planner database is ready.");
