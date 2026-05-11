require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");

const connectDB = require("./db");
const nodesRoutes = require("./routes/nodes.routes");
const iniciarMQTT = require("./mqttClient");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/test", (req, res) => {
  res.send("Servidor Grupo 4 funcionando correctamente");
});

app.use("/nodes", nodesRoutes);

const PORT = process.env.PORT || 3000;

connectDB().then(() => {
 iniciarMQTT();

  app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
  });
});