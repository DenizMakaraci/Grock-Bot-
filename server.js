require("dotenv").config();
const express = require("express");
const generateRouter = require("./routes/generate");

const app = express();
app.use(express.json({ limit: "2mb" }));
app.use("/api", generateRouter);

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`listening on ${port}`);
});
