def test_how_to_play_page(client):
    response = client.get("/how-to-play")
    assert response.status_code == 200
    assert b"30 characters" in response.data
    assert b"unanswered" in response.data.lower()


def test_how_to_play_link_on_home(client):
    response = client.get("/")
    assert response.status_code == 200
    assert b"/how-to-play" in response.data


def test_existing_navigation_links_remain_on_home(client):
    response = client.get("/")
    assert response.status_code == 200
    assert b'href="/">Quizzes</a>' in response.data
    assert b'href="/how-to-play">How to Play</a>' in response.data
    assert b'href="/leaderboard">Leaderboard</a>' in response.data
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
