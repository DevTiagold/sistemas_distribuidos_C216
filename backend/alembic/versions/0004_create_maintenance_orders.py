"""Create maintenance orders.

Revision ID: 0004
Revises: 0003
"""

import sqlalchemy as sa

from alembic import op

revision = "0004"
down_revision = "0003"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "maintenance_orders",
        sa.Column("id", sa.Integer(), sa.Identity(), nullable=False),
        sa.Column("equipment_id", sa.Integer(), nullable=False),
        sa.Column("maintenance_type", sa.Text(), nullable=False),
        sa.Column("priority", sa.Text(), nullable=False),
        sa.Column("status", sa.Text(), nullable=False, server_default="open"),
        sa.Column("problem_description", sa.Text(), nullable=False),
        sa.Column("assigned_to", sa.Text(), nullable=True),
        sa.Column("resolution_description", sa.Text(), nullable=True),
        sa.Column(
            "opened_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()
        ),
        sa.Column("completed_at", sa.DateTime(timezone=True), nullable=True),
        sa.CheckConstraint(
            "maintenance_type IN ('preventive', 'corrective')",
            name="ck_maintenance_orders_type",
        ),
        sa.CheckConstraint(
            "priority IN ('low', 'medium', 'high', 'critical')",
            name="ck_maintenance_orders_priority",
        ),
        sa.CheckConstraint(
            "status IN ('open', 'in_progress', 'completed', 'cancelled')",
            name="ck_maintenance_orders_status",
        ),
        sa.CheckConstraint(
            "length(problem_description) >= 1 AND length(problem_description) <= 2000",
            name="ck_maintenance_orders_problem_length",
        ),
        sa.ForeignKeyConstraint(["equipment_id"], ["equipments.id"], ondelete="RESTRICT"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_maintenance_orders_equipment_id", "maintenance_orders", ["equipment_id"])
    op.create_index("ix_maintenance_orders_status", "maintenance_orders", ["status"])
    op.create_index("ix_maintenance_orders_priority", "maintenance_orders", ["priority"])


def downgrade() -> None:
    op.drop_index("ix_maintenance_orders_priority", table_name="maintenance_orders")
    op.drop_index("ix_maintenance_orders_status", table_name="maintenance_orders")
    op.drop_index("ix_maintenance_orders_equipment_id", table_name="maintenance_orders")
    op.drop_table("maintenance_orders")
