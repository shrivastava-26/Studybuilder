console.log("Starting DB shell...");

const readline = require("readline");
const Database = require("better-sqlite3");

const db = new Database(
  "C:/Users/praj/OneDrive - The Emmes Company, LLC/Desktop/studybuilder/backend/data/studybuilder.db"
);

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

process.stdout.write("sqlite> ");

rl.on("line", (line) => {
  if (line.trim() === ".exit") {
    db.close();
    process.exit(0);
  }

  try {
    const stmt = db.prepare(line);
    const result = stmt.reader ? stmt.all() : stmt.run();
    console.table(result);
  } catch (e) {
    console.error(e.message);
  }

  process.stdout.write("sqlite> ");
});