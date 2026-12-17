# Contributing to QuizMaster

Thank you for helping! This guide is for first-time contributors.

## Before you start

1. Find an open issue you would like to work on.
2. Comment on the issue and say you want to work on it.
3. Wait until a maintainer assigns the issue to you. Please do not start before that.

## Steps

1. Fork the repo using the "Fork" button on GitHub.
2. Clone your fork:

   ```
   git clone https://github.com/<your-username>/QuizMaster.git
   cd QuizMaster
   ```

3. Set up the project by following the Quick start in [README.md](README.md).
4. Create a branch named like `fix/issue-12-short-name`:

   ```
   git checkout -b fix/issue-12-short-name
   ```

5. Make your changes.
6. Run the tests and make sure they pass (see [Testing](#testing) to run a single file or test):

   ```
   pytest
   ```

7. Commit and push:

   ```
   git add .
   git commit -m "Short message about what you changed"
   git push origin fix/issue-12-short-name
   ```

8. Open a pull request on GitHub.

## Testing

Before running tests, activate your virtual environment and install the dependencies from [README.md](README.md) (`pip install -r requirements.txt`). Run all commands from the project root, the folder that contains `pytest.ini`.

### Running tests

Run every test:

```
pytest
```

Run one test file:

```
pytest tests/test_api.py
```

Run one test function (file name, `::`, then the function name):

```
pytest tests/test_api.py::test_create_quiz
```

Run all tests whose name contains a word:

```
pytest -k duplicate
```

Add `-v` to any command to see each test name and its result:

```
pytest tests/test_api.py -v
```

### Fixtures

A fixture is a helper function that prepares something a test needs. A test uses a fixture by putting its name in the function parameters. The fixtures live in `tests/conftest.py`, and pytest finds them automatically, so you do not need to import them.

- `app` creates a fresh Flask app in testing mode. It uses an in-memory SQLite database (`sqlite://`), so no database file is created and your real data is never touched. Every test gets a new, empty database, and the tables are dropped when the test ends, so tests cannot affect each other. Seed data is switched off (`LOAD_SEED_DATA` is `False`).
- `client` is a test client built from `app`. It sends requests such as `client.get(...)` and `client.post(...)` straight to the app without starting a web server.

`tests/test_api.py` also has small helper functions you can reuse: `create_quiz(client, title)` creates a quiz and returns its id, and `add_question(client, quiz_id)` adds a question to a quiz.

### Writing a new API test

Add the test to `tests/test_api.py`. The function name must start with `test_`. This example creates a quiz, adds a question, and checks that the quiz endpoint returns it:

```python
def test_get_quiz_includes_questions(client):
    quiz_id = create_quiz(client, "Maths")
    add_question(client, quiz_id)

    response = client.get(f"/api/quizzes/{quiz_id}")

    assert response.status_code == 200
    assert len(response.get_json()["questions"]) == 1
```

Run only your new test to check it passes:

```
pytest tests/test_api.py::test_get_quiz_includes_questions
```

Then run `pytest` to make sure nothing else broke.

## Pull request rules

- One issue per pull request. Keep it small.
- Write a clear title, for example "Add search box to the quiz list".
- Link the issue in the description with `Closes #<number>`, for example `Closes #12`.
- Keep the code simple and easy to read. Follow PEP 8 for Python.

If you are stuck, ask a question in the issue. Nobody will mind.
