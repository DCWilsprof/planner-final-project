# Day by Day Planner

A single-user daily planner built using the same general stack as the Animal Adoption Board project:

- Vue 3
- Vite
- Express 5
- SQLite using Node's built-in `node:sqlite` module

## Features in this starter version

- Monthly calendar with task indicators.
- Add tasks with a date, notes, and point value.
- View tasks for the selected day.
- Edit task names and delete tasks.
- Complete a task to earn its points. A task can award points only once.
- Add custom rewards to the reward store.
- Redeem rewards when the points balance is high enough.
- SQLite persistence for tasks, points, rewards, and purchases.

## Requirements

Use Node.js **22.18.0 or newer in the Node 22 line**, or Node.js **24.12.0 or newer**. The built-in `node:sqlite` module is used, so a separate SQLite package is not required.

Check your version:

```sh
node --version
```

## Setup

Open a terminal in this project folder and run:

```sh
npm install
node seed.js
```

The seed command creates the database and adds a few starter rewards. It will not add the starter rewards again if they already exist.

## Run the project

Open two terminals in the project folder.

Terminal 1 — start the Express API:

```sh
node --watch server.js
```

Terminal 2 — start the Vue app:

```sh
npm run dev
```

Open the local URL printed by Vite in your browser.

## Database

The SQLite database file `planner.db` is created in the project folder. It stores:

- Tasks and their completion status.
- The single planner's points balance.
- Reward options.
- Reward purchase history.

To reset the project data, stop the server, delete `planner.db`, and run:

```sh
node seed.js
```

This resets tasks and points and recreates the starter rewards.

## Notes about this first version

- This is a local, single-user project. It does not include accounts or login.
- Completing a task awards its points once. Completed tasks cannot be edited in this starter version.
- Deleting a task does not reverse points that were already earned.
- The calendar is a monthly view. Selecting a date displays that day's tasks.
- The edit action currently changes the task name; additional edit fields can be added as the project develops.
