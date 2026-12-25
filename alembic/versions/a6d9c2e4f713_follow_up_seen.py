"""mark follow-ups as seen

Revision ID: a6d9c2e4f713
Revises: e3b7c1d9a402
Create Date: 2026-12-25 16:30:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = 'a6d9c2e4f713'
down_revision: Union[str, None] = 'e3b7c1d9a402'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    with op.batch_alter_table('discharge_records', schema=None) as batch_op:
        batch_op.add_column(sa.Column('follow_up_seen_at', sa.DateTime(), nullable=True))


def downgrade() -> None:
    with op.batch_alter_table('discharge_records', schema=None) as batch_op:
        batch_op.drop_column('follow_up_seen_at')
