from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def test_home_serves_frontend_html():
    response = client.get("/")

    assert response.status_code == 200
    assert response.headers["content-type"].startswith("text/html")
    assert "AI Face Attendance System" in response.text


def test_login_page_serves_login_html():
    response = client.get("/login.html")

    assert response.status_code == 200
    assert response.headers["content-type"].startswith("text/html")
    assert "Welcome Back" in response.text
