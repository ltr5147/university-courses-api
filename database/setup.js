const sqlite3 = require('sqlite3');
const path = require('node:path');

const databasePath = path.join(__dirname, '..', 'university.db');

function setupDatabase(filePath = databasePath) {
  return new Promise((resolve, reject) => {
    const db = new sqlite3.Database(filePath, (openError) => {
      if (openError) return reject(openError);
      db.run(`
        CREATE TABLE IF NOT EXISTS courses (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          courseCode TEXT NOT NULL UNIQUE CHECK (length(trim(courseCode)) > 0),
          title TEXT NOT NULL CHECK (length(trim(title)) > 0),
          credits INTEGER NOT NULL CHECK (credits > 0),
          description TEXT NOT NULL CHECK (length(trim(description)) > 0),
          semester TEXT NOT NULL CHECK (length(trim(semester)) > 0)
        )
      `, (error) => {
        db.close((closeError) => {
          if (error || closeError) return reject(error || closeError);
          resolve();
        });
      });
    });
  });
}

if (require.main === module) {
  setupDatabase().then(() => {
    console.log('University database and courses table created successfully.');
  }).catch((error) => {
    console.error('Could not create database:', error.message);
    process.exitCode = 1;
  });
}

module.exports = { setupDatabase, databasePath };
