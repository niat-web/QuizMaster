def test_home_page(client):
    response = client.get("/")
    assert response.status_code == 200


def test_quiz_page(client):
    response = client.get("/quiz/1")
    assert response.status_code == 200


def test_result_page(client):
    response = client.get("/result")
    assert response.status_code == 200


def test_leaderboard_page(client):
    response = client.get("/leaderboard")
    assert response.status_code == 200

def test_create_page(client):
    response = client.get("/create")
    assert response.status_code == 200
    assert b'id="quiz-form"' in response.data
    assert b'<a href="/create">Create quiz</a>' in response.data