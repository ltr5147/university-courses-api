const express = require('express');
const sqlite3 = require('sqlite3');
const { databasePath } = require('./database/setup');

function createApp(db) {
  const app = express();
  app.use(express.json());

  function validateCourse(req, res, next) {
    const body = req.body;
    const textFields = ['courseCode', 'title', 'description', 'semester'];
    if (!body || textFields.some((field) =>
      typeof body[field] !== 'string' || !body[field].trim()
    )) {
      return res.status(400).json({
        error: 'courseCode, title, description, and semester are required non-empty strings.',
      });
    }
    if (!Number.isSafeInteger(body.credits) || body.credits <= 0) {
      return res.status(400).json({ error: 'Credits must be a positive integer.' });
    }
    res.locals.values = [
      body.courseCode.trim(), body.title.trim(), body.credits,
      body.description.trim(), body.semester.trim(),
    ];
    next();
  }

  app.param('id', (req, res, next, value) => {
    const id = Number(value);
    if (!/^[1-9]\d*$/.test(value) || !Number.isSafeInteger(id)) {
      return res.status(400).json({ error: 'Course ID must be a positive integer.' });
    }
    res.locals.courseId = id;
    next();
  });

  function databaseError(error, res) {
    if (error.code === 'SQLITE_CONSTRAINT') {
      return res.status(409).json({ error: 'A course with this course code already exists.' });
    }
    console.error('Database operation failed:', error.message);
    return res.status(500).json({ error: 'Unable to complete the database operation.' });
  }

  app.get('/api/courses', (req, res) => {
    db.all('SELECT * FROM courses ORDER BY id', [], (error, courses) => {
      if (error) return databaseError(error, res);
      res.status(200).json(courses);
    });
  });

  app.get('/api/courses/:id', (req, res) => {
    db.get('SELECT * FROM courses WHERE id = ?', [res.locals.courseId], (error, course) => {
      if (error) return databaseError(error, res);
      if (!course) return res.status(404).json({ error: 'Course not found.' });
      res.status(200).json(course);
    });
  });

  app.post('/api/courses', validateCourse, (req, res) => {
    db.run(`
      INSERT INTO courses (courseCode, title, credits, description, semester)
      VALUES (?, ?, ?, ?, ?)
    `, res.locals.values, function (error) {
      if (error) return databaseError(error, res);
      const [courseCode, title, credits, description, semester] = res.locals.values;
      res.status(201).location(`/api/courses/${this.lastID}`).json({
        id: this.lastID, courseCode, title, credits, description, semester,
      });
    });
  });

  app.put('/api/courses/:id', validateCourse, (req, res) => {
    const id = res.locals.courseId;
    db.run(`
      UPDATE courses
      SET courseCode = ?, title = ?, credits = ?, description = ?, semester = ?
      WHERE id = ?
    `, [...res.locals.values, id], function (error) {
      if (error) return databaseError(error, res);
      if (this.changes === 0) return res.status(404).json({ error: 'Course not found.' });
      const [courseCode, title, credits, description, semester] = res.locals.values;
      res.status(200).json({ id, courseCode, title, credits, description, semester });
    });
  });

  app.delete('/api/courses/:id', (req, res) => {
    db.run('DELETE FROM courses WHERE id = ?', [res.locals.courseId], function (error) {
      if (error) return databaseError(error, res);
      if (this.changes === 0) return res.status(404).json({ error: 'Course not found.' });
      res.status(200).json({ message: 'Course deleted.' });
    });
  });

  app.use((req, res) => {
    res.status(404).json({ error: 'Endpoint not found.' });
  });

  app.use((error, req, res, next) => {
    if (error.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Request body must contain valid JSON.' });
    }
    res.status(error.status || 500).json({ error: 'Unable to process request.' });
  });
  return app;
}

if (require.main === module) {
  const db = new sqlite3.Database(databasePath, sqlite3.OPEN_READWRITE, (error) => {
    if (error) {
      console.error('Could not open university.db. Run npm run setup and npm run seed first.');
      process.exitCode = 1;
      return;
    }
    const server = createApp(db).listen(3000, () => {
      console.log('Course API running at http://localhost:3000/api/courses');
    });
    function shutdown() {
      server.close(() => db.close());
    }
    process.once('SIGINT', shutdown);
    process.once('SIGTERM', shutdown);
  });
}

module.exports = { createApp };
