import { pool } from "../db.ts";
import express from "express";

const app = express();

app.get("/api.documents", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM documents");
  } catch (error) {}
});
