ALTER TABLE rooms ADD COLUMN quick INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
CREATE TABLE quick_tickets (token TEXT PRIMARY KEY, canceled INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL);
--> statement-breakpoint
CREATE INDEX rooms_quick_wait ON rooms(quick, guest, seen0);
