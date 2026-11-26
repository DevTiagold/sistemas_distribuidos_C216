from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.item import Item


class ItemRepository:
    def __init__(self, session: Session):
        self.session = session

    def list(self) -> list[Item]:
        return list(self.session.scalars(select(Item).order_by(Item.id)))

    def add(self, item: Item) -> Item:
        self.session.add(item)
        self.session.flush()
        return item
