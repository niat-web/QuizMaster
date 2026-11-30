# QuizMaster architecture

QuizMaster is a small Flask application. Server-rendered Jinja templates provide
the pages, browser JavaScript calls the JSON API with `fetch`, and
Flask-SQLAlchemy stores quizzes, questions, and attempts.

## Project layout

```text
run.py                    Application entry point
app/
  __init__.py              Flask app factory, database and rate-limit setup
  routes.py                Page routes, API routes, validation and scoring
  models.py                Quiz, Question and Attempt database models
  seed.py                  Sample quiz data
  templates/               Jinja page templates
  static/
    css/style.css          Shared page styling
    js/                    Browser-side page behavior
docs/
  api.md                   API endpoint and request/response reference
  architecture.md          This architecture overview
tests/                     pytest coverage for pages, API and models
```

## Main components

```text
Browser
  |  GET page; render HTML/CSS and run page JavaScript
  |  fetch JSON requests
  v
Flask application (app/__init__.py)
  +-- pages blueprint (HTML routes in app/routes.py)
  +-- api blueprint (/api routes in app/routes.py)
  |
  v
SQLAlchemy models (app/models.py)
  |
  v
SQLite by default; another SQLAlchemy database via DATABASE_URL
```

`run.py` calls `create_app()` from `app/__init__.py`. The app factory configures
the database and submission rate limiter, registers the page and API
blueprints, creates missing tables, and loads sample data when the database is
empty. The database defaults to SQLite; `DATABASE_URL` can select another
supported SQLAlchemy database.

The page blueprint renders templates in `app/templates/`. The matching
JavaScript files in `app/static/js/` make API requests and update the page:

| Page | Template | Browser code |
| --- | --- | --- |
| Quiz list | `index.html` | `index.js` |
| Take a quiz | `quiz.html` | `quiz.js` |
| Results | `result.html` | `result.js` |
| Leaderboard | `leaderboard.html` | `leaderboard.js` |
| Create a quiz | `create.html` | `create.js` |
| Player history | `history.html` | `history.js` |

## Quiz submission flow

1. The browser opens `/quiz/<quiz_id>`. `quiz_page` renders `quiz.html`, and
   `quiz.js` requests `GET /api/quizzes/<quiz_id>` to load the quiz and its
   questions.
2. The player selects answers. On submission, `quiz.js` sends the player name,
   selected answers, and elapsed time to
   `POST /api/quizzes/<quiz_id>/submit`.
3. The API route in `app/routes.py` validates the request, scores the answers
   on the server, creates an `Attempt`, and commits it through SQLAlchemy.
4. The response contains the score and attempt details. The browser stores the
   result in `sessionStorage` and opens `/result`; `result.js` displays it.
5. The result page links to the leaderboard. `leaderboard.js` calls
   `GET /api/quizzes/<quiz_id>/leaderboard`, which returns the top attempts for
   that quiz.

## Where to make common changes

- **Leaderboard ranking or number of results:** change the
  `leaderboard` API route in `app/routes.py`. The current route sorts by score
  and then time, and returns at most ten attempts. Update `leaderboard.js` or
  `leaderboard.html` if the displayed columns or layout also change.
- **Fields returned by an API endpoint:** update the endpoint in
  `app/routes.py` and, where appropriate, the related `to_dict()` method in
  `app/models.py`. For example, quiz fields are serialized by `Quiz.to_dict()`
  and attempt fields by `Attempt.to_dict()`. `Question.to_dict()` deliberately
  omits the correct answer from quiz questions sent to the browser.
- **Page layout or browser behavior:** update the matching template under
  `app/templates/` or script under `app/static/js/`.
- **API documentation and tests:** update `docs/api.md` and the relevant tests
  under `tests/` whenever an endpoint's behavior or response changes.

See [API documentation](api.md) for endpoint details and examples. Run
`pytest` to execute the test suite.
