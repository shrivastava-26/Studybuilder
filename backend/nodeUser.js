const bcrypt = require("bcryptjs");
const Database = require("better-sqlite3");

const db = new Database(
  "C:/Users/praj/OneDrive - The Emmes Company, LLC/Desktop/studybuilder/backend/data/studybuilder.db"
);

const hash = bcrypt.hashSync("prince123", 10);

db.prepare(`
  INSERT INTO users (email, password, role)
  VALUES (?, ?, ?)
`).run("prince@gmail.com", hash, "VIEWER");

db.close();

console.log("✅ User prince@gmail.com added successfully");