import pytest
from fastapi import FastAPI
from fastapi.routing import APIRoute

from main import app, health, root


def _route_by_path(path):
    return next(
        route
        for route in app.routes
        if isinstance(route, APIRoute) and route.path == path
    )


def test_root_returns_expected_message():
    assert root() == {"message": "Backend C216 funcionando!"}


def test_health_returns_expected_status():
    assert health() == {"status": "ok"}


def test_app_is_fastapi_instance():
    assert isinstance(app, FastAPI)


@pytest.mark.parametrize(
    ("endpoint_function", "expected_response"),
    [
        (root, {"message": "Backend C216 funcionando!"}),
        (health, {"status": "ok"}),
    ],
)
def test_endpoint_function_contracts(endpoint_function, expected_response):
    assert endpoint_function() == expected_response


@pytest.mark.parametrize(
    ("path", "endpoint_name"),
    [
        ("/", "root"),
        ("/health", "health"),
    ],
)
def test_routes_are_registered(path, endpoint_name):
    route = _route_by_path(path)

    assert route.endpoint.__name__ == endpoint_name


@pytest.mark.parametrize(
    ("path", "expected_methods"),
    [
        ("/", {"GET"}),
        ("/health", {"GET"}),
    ],
)
def test_routes_use_get_method(path, expected_methods):
    route = _route_by_path(path)

    assert route.methods == expected_methods
