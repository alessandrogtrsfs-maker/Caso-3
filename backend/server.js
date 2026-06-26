const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { Pool } = require("pg");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

let pool = null;

if (process.env.DATABASE_URL) {
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
      rejectUnauthorized: false
    }
  });
}

app.get("/", (req, res) => {
  res.json({
    message: "API funcionando correctamente"
  });
});

app.get("/db-test", async (req, res) => {
  try {
    if (!pool) {
      return res.status(500).json({
        error: "Base de datos no configurada. Falta DATABASE_URL en el archivo .env"
      });
    }

    const result = await pool.query("SELECT NOW() AS fecha_servidor");

    res.json({
      message: "Conexión a Supabase funcionando correctamente",
      fecha_servidor: result.rows[0].fecha_servidor
    });
  } catch (error) {
    console.error("Error en /db-test:", error);

    res.status(500).json({
      error: "Error al conectar con Supabase",
      detalle: error.message,
      codigo: error.code || null
    });
  }
});

app.get("/personas", async (req, res) => {
  try {
    if (!pool) {
      return res.status(500).json({
        error: "Base de datos no configurada. Falta DATABASE_URL en el archivo .env"
      });
    }

    const result = await pool.query("SELECT * FROM personas ORDER BY id DESC");
    res.json(result.rows);
  } catch (error) {
    console.error("Error en GET /personas:", error);

    res.status(500).json({
      error: "Error al listar personas",
      detalle: error.message,
      codigo: error.code || null
    });
  }
});

app.post("/personas", async (req, res) => {
  try {
    if (!pool) {
      return res.status(500).json({
        error: "Base de datos no configurada. Falta DATABASE_URL en el archivo .env"
      });
    }

    const { nombres, apellidos, documento, edad, nacionalidad, situacion } = req.body;

    if (!nombres || !apellidos) {
      return res.status(400).json({
        error: "Los campos nombres y apellidos son obligatorios"
      });
    }

    const result = await pool.query(
      `INSERT INTO personas 
      (nombres, apellidos, documento, edad, nacionalidad, situacion)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *`,
      [nombres, apellidos, documento, edad, nacionalidad, situacion]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Error en POST /personas:", error);

    res.status(500).json({
      error: "Error al registrar persona",
      detalle: error.message,
      codigo: error.code || null
    });
  }
});

app.post("/seguimientos", async (req, res) => {
  try {
    if (!pool) {
      return res.status(500).json({
        error: "Base de datos no configurada. Falta DATABASE_URL en el archivo .env"
      });
    }

    const { persona_id, observacion, estado } = req.body;

    if (!persona_id || !observacion) {
      return res.status(400).json({
        error: "Los campos persona_id y observacion son obligatorios"
      });
    }

    const result = await pool.query(
      `INSERT INTO seguimientos 
      (persona_id, observacion, estado)
      VALUES ($1, $2, $3)
      RETURNING *`,
      [persona_id, observacion, estado]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Error en POST /seguimientos:", error);

    res.status(500).json({
      error: "Error al registrar seguimiento",
      detalle: error.message,
      codigo: error.code || null
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor backend ejecutándose en el puerto ${PORT}`);
});