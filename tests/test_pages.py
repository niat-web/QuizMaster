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

def test_home_page_has_filter_dropdowns(client):
    response = client.get("/")
    html = response.get_data(as_text=True)

    assert response.status_code == 200
    assert 'id="category-filter"' in html
    assert 'id="difficulty-filter"' in html
    assert "All categories" in html
    assert "All difficulties" in html
    for difficulty in ["easy", "medium", "hard"]:
        assert f'value="{difficulty}"' in html