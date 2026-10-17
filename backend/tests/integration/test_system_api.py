import pytest

pytestmark = pytest.mark.integration


@pytest.mark.parametrize(
    ("path", "expected_json"),
    [
        ("/", {"message": "Backend C216 funcionando!"}),
        ("/health", {"status": "ok"}),
    ],
)
def test_system_endpoints_return_expected_response(client, path, expected_json):
    response = client.get(path)

    assert response.status_code == 200
    assert response.json() == expected_json


def test_unknown_route_returns_not_found(client):
    response = client.get("/rota-inexistente")

    assert response.status_code == 404
    assert response.json() == {"detail": "Not Found"}
