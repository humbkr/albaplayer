-- +migrate Up
ALTER TABLE collections ADD COLUMN updated_at INTEGER NOT NULL DEFAULT 0;
UPDATE collections SET updated_at = COALESCE(created_at, 0);

-- +migrate Down
ALTER TABLE collections DROP COLUMN updated_at;
