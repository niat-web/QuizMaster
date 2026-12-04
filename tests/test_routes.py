def test_custom_404_page(client):
    response = client.get("/hello")
    assert response.status_code == 404
    assert b"404" in response.data
    assert b'href="/"' in response.data


def test_api_404_returns_json(client):
    response = client.get("/api/hello")
    assert response.status_code == 404
    assert response.get_json() == {"error": "Not found"}


def test_api_405_returns_json(client):
    response = client.post("/api/stats")
    assert response.status_code == 405
    assert response.get_json() == {"error": "Method not allowed"}
    assert "GET" in response.headers["Allow"]


def test_page_405_returns_html(client):
    response = client.post("/leaderboard")
    assert response.status_code == 405
    assert response.mimetype == "text/html"


def break_route(app, endpoint):
    # Makes a route crash, and lets the 500 handler run during tests
    def crash():
        raise RuntimeError("secret details")

    app.config["PROPAGATE_EXCEPTIONS"] = False
    app.view_functions[endpoint] = crash


def test_api_500_returns_json_without_details(app, client):
    break_route(app, "api.stats")
    response = client.get("/api/stats")
    assert response.status_code == 500
    assert response.get_json() == {"error": "Internal server error"}


def test_page_500_returns_html(app, client):
    break_route(app, "pages.index")
    response = client.get("/")
    assert response.status_code == 500
    assert response.mimetype == "text/html"
    assert b"secret details" not in response.data
