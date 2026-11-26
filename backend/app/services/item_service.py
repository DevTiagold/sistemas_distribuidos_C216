from collections.abc import Iterator
from contextlib import contextmanager

from sqlalchemy.exc import IntegrityError

from app.core.exceptions import ItemNameAlreadyExistsError
from app.models.item import Item
from app.repositories.item_repository import ItemRepository
from app.schemas.item import ItemCreate


class ItemService:
    def __init__(self, repository: ItemRepository):
        self.repository = repository

    @contextmanager
    def _transaction(self) -> Iterator[None]:
        try:
            yield
            self.repository.session.commit()
        except Exception:
            self.repository.session.rollback()
            raise

    def list(self) -> list[Item]:
        return self.repository.list()

    def create(self, data: ItemCreate) -> Item:
        try:
            with self._transaction():
                item = self.repository.add(Item(**data.model_dump()))
        except IntegrityError as exc:
            constraint_name = getattr(getattr(exc.orig, "diag", None), "constraint_name", None)
            if constraint_name != "uq_items_name":
                raise
            raise ItemNameAlreadyExistsError from exc
        return item
