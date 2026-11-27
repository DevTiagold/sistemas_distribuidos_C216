"""Create equipments.

Revision ID: 0003
Revises: 0002
"""

import sqlalchemy as sa

from alembic import op

revision = "0003"
down_revision = "0002"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "equipments",
        sa.Column("id", sa.Integer(), sa.Identity(), nullable=False),
        sa.Column("code", sa.Text(), nullable=False),
        sa.Column("name", sa.Text(), nullable=False),
        sa.Column("category", sa.Text(), nullable=False),
        sa.Column("manufacturer", sa.Text(), nullable=True),
        sa.Column("model", sa.Text(), nullable=True),
        sa.Column("sector", sa.Text(), nullable=True),
        sa.Column(
            "operational_status",
            sa.Text(),
            nullable=False,
            server_default="operational",
        ),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()
        ),
        sa.CheckConstraint(
            "length(code) >= 1 AND length(code) <= 50", name="ck_equipments_code_length"
        ),
        sa.CheckConstraint(
            "length(name) >= 1 AND length(name) <= 120", name="ck_equipments_name_length"
        ),
        sa.CheckConstraint(
            "length(category) >= 1 AND length(category) <= 80",
            name="ck_equipments_category_length",
        ),
        sa.CheckConstraint(
            "operational_status IN ('operational', 'maintenance', 'inactive')",
            name="ck_equipments_operational_status",
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("code", name="uq_equipments_code"),
    )
    op.create_index("ix_equipments_sector", "equipments", ["sector"])
    op.create_index("ix_equipments_operational_status", "equipments", ["operational_status"])


def downgrade() -> None:
    op.drop_index("ix_equipments_operational_status", table_name="equipments")
    op.drop_index("ix_equipments_sector", table_name="equipments")
    op.drop_table("equipments")
