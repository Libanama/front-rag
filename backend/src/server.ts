import express from "express";

const app = express();

app.get("/api/health", (req, res) => {
  res.json({
    message: "Le backend fonctionne",
  });
});

app.listen(3000, () => {
  console.log("Backend lancé sur localhost:3000");
});
