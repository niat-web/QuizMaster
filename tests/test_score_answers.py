from types import SimpleNamespace

from app.routes import score_answers


def _make_quiz(questions):
    return SimpleNamespace(questions=questions)


def _make_question(qid, question_type, correct_option):
    return SimpleNamespace(
        id=qid,
        question_type=question_type,
        correct_option=correct_option,
    )


def test_score_answers_all_correct():
    quiz = _make_quiz([
        _make_question(1, "multiple_choice", "A"),
        _make_question(2, "true_false", "B"),
    ])
    answers = {"1": "A", "2": "B"}

    assert score_answers(quiz, answers) == 2


def test_score_answers_wrong_answers():
    quiz = _make_quiz([
        _make_question(1, "multiple_choice", "A"),
        _make_question(2, "true_false", "B"),
    ])
    answers = {"1": "C", "2": "A"}

    assert score_answers(quiz, answers) == 0


def test_score_answers_missing_and_none_answers():
    quiz = _make_quiz([
        _make_question(1, "multiple_choice", "A"),
        _make_question(2, "true_false", "B"),
    ])

    assert score_answers(quiz, {}) == 0
    assert score_answers(quiz, {"1": "A"}) == 1
    assert score_answers(quiz, None) == 0


def test_score_answers_invalid_options_and_unknown_type():
    quiz = _make_quiz([
        _make_question(1, "true_false", "A"),
        _make_question(2, "multiple_choice", "B"),
        _make_question(3, "unknown_type", "A"),
    ])
    answers = {"1": "C", "2": "Z", "3": "A"}

    assert score_answers(quiz, answers) == 0