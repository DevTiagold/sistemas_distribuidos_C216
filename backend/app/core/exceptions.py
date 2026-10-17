class TaskNotFoundError(Exception):
    """A tarefa solicitada nao existe."""


class InvalidTaskFieldError(Exception):
    def __init__(self, field: str):
        self.field = field
        super().__init__(f"{field} may not be null")
