const express = require("express");

const cors = require("cors");

const sqlite3 = require("sqlite3").verbose();

const path = require("path");

const app = express();

const PORT = process.env.PORT || 3000;

app.use(cors());

app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));

const databasePath = path.join(__dirname, "data", "inscripciones.db");

const db = new sqlite3.Database(databasePath, (error) => {
    if (error) {
        console.error("Error al conectar con la base de datos:", error.message);
    } else {
        console.log("Base de datos SQLite conectada correctamente.");
    }
});

db.run(`
    CREATE TABLE IF NOT EXISTS inscripciones (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        correo TEXT NOT NULL,
        edad INTEGER NOT NULL,
        telefono TEXT NOT NULL,
        taller TEXT NOT NULL,
        observacion TEXT,
        fecha_registro TEXT DEFAULT CURRENT_TIMESTAMP
    )
`);

app.get("/api/inscripciones", (req, res) => {
    const sql = "SELECT * FROM inscripciones ORDER BY id DESC";

    db.all(sql, [], (error, rows) => {
        if (error) {
            return res.status(500).json({ mensaje: "Error al consultar las inscripciones." });
        }

        res.json(rows);
    });
});

app.post("/api/inscripciones", (req, res) => {
    const { nombre, correo, edad, telefono, taller, observacion } = req.body;

    if (!nombre || !correo || !edad || !telefono || !taller) {
        return res.status(400).json({ mensaje: "Todos los campos obligatorios deben estar completos." });
    }

    if (Number(edad) < 12) {
        return res.status(400).json({ mensaje: "La edad debe ser mayor o igual a 12 anos." });
    }

    if (!/^\d{10}$/.test(telefono)) {
        return res.status(400).json({ mensaje: "El telefono debe tener exactamente 10 digitos." });
    }

    const sql = `
        INSERT INTO inscripciones (nombre, correo, edad, telefono, taller, observacion)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    const valores = [nombre, correo, edad, telefono, taller, observacion || ""];

    db.run(sql, valores, function (error) {
        if (error) {
            return res.status(500).json({ mensaje: "Error al guardar la inscripcion." });
        }

        res.status(201).json({
            mensaje: "Inscripcion guardada correctamente.",
            id: this.lastID
        });
    });
});

app.delete("/api/inscripciones/:id", (req, res) => {
    const { id } = req.params;

    const sql = "DELETE FROM inscripciones WHERE id = ?";

    db.run(sql, [id], function (error) {
        if (error) {
            return res.status(500).json({ mensaje: "Error al eliminar la inscripcion." });
        }

        if (this.changes === 0) {
            return res.status(404).json({ mensaje: "Inscripcion no encontrada." });
        }

        res.json({ mensaje: "Inscripcion eliminada correctamente." });
    });
});

app.listen(PORT, () => {
    console.log(`Servidor iniciado en http://localhost:${PORT}`);
});