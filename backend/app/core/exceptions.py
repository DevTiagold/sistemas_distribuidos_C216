class TaskNotFoundError(Exception):
    """A tarefa solicitada nao existe."""


class InvalidTaskFieldError(Exception):
    def __init__(self, field: str):
        self.field = field
        super().__init__(f"{field} may not be null")


class ItemNameAlreadyExistsError(Exception):
    """An item with the normalized name already exists."""


class EquipmentNotFoundError(Exception):
    """The requested equipment does not exist."""


class EquipmentCodeAlreadyExistsError(Exception):
    """An equipment code already exists after normalization."""


class EquipmentHasMaintenanceHistoryError(Exception):
    """An equipment with maintenance history cannot be deleted."""


class MaintenanceOrderNotFoundError(Exception):
    """The requested maintenance order does not exist."""


class InvalidMaintenanceStatusTransitionError(Exception):
    """The requested maintenance status transition is not allowed."""


class MaintenanceOrderResolutionRequiredError(Exception):
    """A maintenance order needs a solution before completion."""


class MaintenanceOrderIsTerminalError(Exception):
    """A completed or cancelled order cannot be changed."""
