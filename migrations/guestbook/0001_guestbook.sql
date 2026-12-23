-- Guestbook messages for /guestbook.
-- private = 1 is a secret note for the maintainer. The last CHECK makes it impossible to approve one
-- for the public page by accident.
CREATE TABLE IF NOT EXISTS guestbook (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	name TEXT CHECK (length(name) <= 40),
	message TEXT NOT NULL CHECK (length(message) BETWEEN 1 AND 280),
	private INTEGER NOT NULL DEFAULT 0 CHECK (private IN (0, 1)),
	approved INTEGER NOT NULL DEFAULT 0 CHECK (approved IN (0, 1)),
	created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
	CHECK (NOT (private = 1 AND approved = 1))
);
