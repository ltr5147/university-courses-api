# University Courses API

Logan Runyan · Application Development I Backend

Express REST API with persistent SQLite storage and SQL CRUD queries using the sqlite3 package.

## Run the project

From this folder:

```sh
npm install
npm start
```

The included university.db already contains the eight required courses. The server listens on port 3000.

To recreate a missing database and seed it:

```sh
npm run setup
npm run seed
```

Both scripts close their database connections. Running seed again skips existing course codes without overwriting edits. Starting the API does not reset or reseed the database.

## Endpoints

| Method | URL | Result |
| --- | --- | --- |
| GET | /api/courses | 200 with all courses |
| GET | /api/courses/:id | 200 with one course or 404 |
| POST | /api/courses | 201 with the new course |
| PUT | /api/courses/:id | 200 with the updated course or 404 |
| DELETE | /api/courses/:id | 200 with confirmation or 404 |

POST and PUT accept all five course fields as JSON:

```json
{
  "courseCode": "CS350",
  "title": "Software Engineering",
  "credits": 3,
  "description": "Software design, testing, and team development",
  "semester": "Spring 2027"
}
```

Invalid fields or IDs return 400. A duplicate course code returns 409. Database failures return 500. SQL statements use placeholders for request values.

## Database schema

| Column | SQLite type | Constraint |
| --- | --- | --- |
| id | INTEGER | Primary key, autoincrement |
| courseCode | TEXT | Required, unique |
| title | TEXT | Required |
| credits | INTEGER | Required, positive |
| description | TEXT | Required |
| semester | TEXT | Required |

The starter link and schema diagram were absent from the supplied instructions. This schema uses the five listed fields plus a numeric ID for API routes. The stray quote marks around Calculus I and Physics II were treated as formatting errors and removed.

The submission checklist specifically requests the database file, so university.db is tracked. It contains only the assignment's sample catalog.
