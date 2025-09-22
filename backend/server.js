const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");


app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect("mongodb+srv://Vaibhav:123@cluster0.y1hiwac.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// Routes
app.use("/api/auth", AuthRoutes);
app.use("/api/users", UserRoutes);

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server started on port ${PORT}`));const AuthRoutes = require("./routes/Auth");
const UserRoutes = require("./routes/Users");

const app = express();
