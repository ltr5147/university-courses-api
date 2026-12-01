const sqlite3 = require('sqlite3');
const { databasePath } = require('./setup');

const courses = [
  ['CS101', 'Intro Programming', 3, 'Learn Python basics', 'Fall 2024'],
  ['BIO120', 'General Biology', 3, 'Introduction to biological principles', 'Fall 2024'],
  ['MATH150', 'Calculus I', 4, 'Basic calculus', 'Fall 2024'],
  ['ENG101', 'Composition I', 3, 'Academic writing and critical thinking', 'Spring 2025'],
  ['ME210', 'Thermodynamics', 3, 'Principles of thermodynamics and heat transfer', 'Spring 2025'],
  ['CS301', 'Database Systems', 3, 'Design and implementation of database systems', 'Fall 2024'],
  ['PHYS201', 'Physics II', 4, 'Electricity, magnetism, and modern physics', 'Spring 2025'],
  ['CS201', 'Data Structures', 4, 'Study of fundamental data structures and algorithms', 'Spring 2025'],
];

function seedDatabase(filePath = databasePath) {
  return new Promise((resolve, reject) => {
    const db = new sqlite3.Database(filePath, sqlite3.OPEN_READWRITE, (openError) => {
      if (openError) return reject(openError);
      db.serialize(() => {
        let firstError;
        db.run('BEGIN TRANSACTION');
        for (const course of courses) {
          db.run(`
            INSERT INTO courses (courseCode, title, credits, description, semester)
            VALUES (?, ?, ?, ?, ?)
            ON CONFLICT(courseCode) DO NOTHING
          `, course, (error) => {
            firstError = firstError || error;
          });
        }
        // This callback runs after all INSERT callbacks.
        db.get('SELECT COUNT(*) AS count FROM courses', (error) => {
          firstError = firstError || error;
          db.run(firstError ? 'ROLLBACK' : 'COMMIT', (transactionError) => {
            db.close((closeError) => {
              const failure = firstError || transactionError || closeError;
              if (failure) return reject(failure);
              resolve();
            });
          });
        });
      });
    });
  });
}

if (require.main === module) {
  seedDatabase().then(() => {
    console.log('Course data inserted successfully.');
  }).catch((error) => {
    console.error('Could not seed database:', error.message);
    process.exitCode = 1;
  });
}

module.exports = { seedDatabase };
