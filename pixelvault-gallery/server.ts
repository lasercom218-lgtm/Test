import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("gallery.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS albums (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS images (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    data TEXT NOT NULL,
    name TEXT,
    mime_type TEXT,
    album_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (album_id) REFERENCES albums(id) ON DELETE SET NULL
  );
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // --- Albums API ---
  app.get("/api/albums", (req, res) => {
    try {
      const albums = db.prepare("SELECT * FROM albums ORDER BY name ASC").all();
      res.json(albums);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch albums" });
    }
  });

  app.post("/api/albums", (req, res) => {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: "Album name is required" });
    try {
      const stmt = db.prepare("INSERT INTO albums (name) VALUES (?)");
      const result = stmt.run(name);
      res.json({ id: result.lastInsertRowid, name });
    } catch (error) {
      if ((error as any).code === 'SQLITE_CONSTRAINT') {
        res.status(400).json({ error: "Album already exists" });
      } else {
        res.status(500).json({ error: "Failed to create album" });
      }
    }
  });

  app.delete("/api/albums/:id", (req, res) => {
    const { id } = req.params;
    try {
      db.prepare("DELETE FROM albums WHERE id = ?").run(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete album" });
    }
  });

  // --- Images API ---
  app.get("/api/images", (req, res) => {
    const { albumId } = req.query;
    try {
      let images;
      if (albumId) {
        images = db.prepare("SELECT * FROM images WHERE album_id = ? ORDER BY created_at DESC").all(albumId);
      } else {
        images = db.prepare("SELECT * FROM images ORDER BY created_at DESC").all();
      }
      res.json(images);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch images" });
    }
  });

  app.post("/api/images", (req, res) => {
    const { data, name, mimeType, albumId } = req.body;
    if (!data) return res.status(400).json({ error: "No image data provided" });

    try {
      const stmt = db.prepare("INSERT INTO images (data, name, mime_type, album_id) VALUES (?, ?, ?, ?)");
      const result = stmt.run(data, name, mimeType, albumId || null);
      res.json({ id: result.lastInsertRowid, name, mimeType, albumId });
    } catch (error) {
      res.status(500).json({ error: "Failed to save image" });
    }
  });

  app.patch("/api/images/:id", (req, res) => {
    const { id } = req.params;
    const { albumId, data } = req.body;
    
    try {
      if (data !== undefined && albumId !== undefined) {
        db.prepare("UPDATE images SET data = ?, album_id = ? WHERE id = ?").run(data, albumId, id);
      } else if (data !== undefined) {
        db.prepare("UPDATE images SET data = ? WHERE id = ?").run(data, id);
      } else if (albumId !== undefined) {
        db.prepare("UPDATE images SET album_id = ? WHERE id = ?").run(albumId === 'null' ? null : albumId, id);
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to update image" });
    }
  });

  app.delete("/api/images/:id", (req, res) => {
    const { id } = req.params;
    try {
      db.prepare("DELETE FROM images WHERE id = ?").run(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete image" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
