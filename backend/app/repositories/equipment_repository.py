from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.equipment import Equipment


class EquipmentRepository:
    def __init__(self, session: Session):
        self.session = session

    def list(self) -> list[Equipment]:
        return list(self.session.scalars(select(Equipment).order_by(Equipment.id)))

    def get(self, equipment_id: int) -> Equipment | None:
        return self.session.get(Equipment, equipment_id)

    def add(self, equipment: Equipment) -> Equipment:
        self.session.add(equipment)
        self.session.flush()
        return equipment

    def update(self, equipment: Equipment, values: dict) -> Equipment:
        for field, value in values.items():
            setattr(equipment, field, value)
        self.session.flush()
        return equipment

    def delete(self, equipment: Equipment) -> None:
        self.session.delete(equipment)
        self.session.flush()
