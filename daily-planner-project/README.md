## About this project

daily planner ment to encourage people to get their daily tasks done. implements randomized reward point system ment for stacking up points to choose from rewards. Rewards can be made and some rewards already exist.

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

## AI disclosure

Chat GPT was used to assist in this projects creation. Was used for generating code, debuging, some brainstorming, and created the starting instructions in this todo. Was also used to create css but the file was edited by me. The code the AI generated was reviewed by me and anything unnesecary or too intricate for this project was removed. Whiling figuring out how to add the randomizer function to the site I relied on the AI to help me brainstorm how to do it. I had to reprompt it many times to get the result I was looking for.
