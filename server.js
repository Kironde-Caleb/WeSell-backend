import express from "express";
import pool from "./config/db.js";
import { env } from "./config/env.js";
import bcrypt from "bcrypt";
import jsonwebtoken from "jsonwebtoken";
import cors from "cors";

const app = express();
app.use(express.json());

try {
  const connection = await pool.getConnection();

  if (!connection) {
    console.log("Unable to connect to database");
  }
  console.log("Connected successfully to the database✅");
} catch (error) {
  console.error("An error occurred😩", error);
}

//End point that displays random eatables

app.get("/", middleWare, async (req, res) => {
  try {
    const randEat = "SELECT id, name FROM eatables ORDER BY RAND() LIMIT 1";

    const [result] = await pool.query(randEat);

    if (result.length === 0) {
      return res.status(404).json({
        message: "There's no anything to eat here, try gain later",
      });
    }

    return res.status(200).json({
      id: result[0],
      eatable: result[0].name,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      errorMessage: error,
    });
  }
});

//Inserting new user in database
app.post("/register", async (req, res) => {
  try {
    const { firstName, lastName, email } = req.body;

    const firstnameTrim = firstName.trim();
    const lastnameTrim = lastName.trim();
    const emailTrim = email.trim();

    if (!firstnameTrim || !lastnameTrim || !emailTrim) {
      return res.status(400).json({
        message: "Missing fields!",
      });
    }

    const [userResult] = await pool.query(
      "SELECT * FROM users WHERE email = ?",
      [emailTrim],
    );

    if (userResult.length > 0) {
      return res.status(409).json({
        message: "Email already exists",
      });
    }

    const emailCheck = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailCheck.test(emailTrim)) {
      return res.status(209).json({
        message: "invalid email, use format(user@example.com)",
      });
    }

    const numberCheck = !/\d/;
    if (!numberCheck.test(firstnameTrim)) {
      return res.status(209).json({
        message: "Invalid name format",
      });
    }

    numberCheck.test(lastnameTrim);
    if (!numberCheck) {
      return res.status(209).json({
        message: "Invalid name format",
      });
    }

    //const hashedPassword = await bcrypt.hash(passwordTrim, 10);

    //const newUser =
    // "INSERT INTO users (username, email, password) VALUES (?,?,?)";
    //const [newUserResult] = await pool.query(newUser, [
    // usernameTrim,
    // emailTrim,
    // hashedPassword,
    //]);

    //if (newUserResult.affectedRows === 0) {
    //return res.status(500).json({
    //message: "entry not entered, try gain later",
    //});
    //}

    //return res.status(200).json({
    // message: "registered successfully",
    //id: newUserResult.insertId,
    //});
  } catch (error) {
    return res.status(500).json({
      message: "server error",
      errorMessage: error,
    });
  }
});

//Login end point with jwtwebtoken
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const emailTrim = email.trim();
    const passwordTrim = password.trim();

    if (!emailTrim || !passwordTrim) {
      return res.status(400).json({
        message: "Missing fields!",
      });
    }

    const [result] = await pool.query(
      "SELECT id, email, password FROM users WHERE email = ?",
      [emailTrim],
    );

    if (result.length === 0) {
      return res.status(404).json({
        message: "Invalid email or password",
      });
    }

    const userData = result[0].password;
    const checkPassword = await bcrypt.compare(password, userData);

    if (!checkPassword) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    const payload = {
      userId: result[0].id,
      username: result[0].username,
      email: result[0].email,
    };

    const token = jsonwebtoken.sign(payload, env.jwtSecretKey, {
      expiresIn: env.userTime,
    });

    return res.status(201).json({
      message: "login successful",
      token: token,
    });
  } catch (error) {
    console.log("error", error);

    return res.status(500).json({
      message: "server error",
      messageError: error.message,
    });
  }
});

//MIDDLE WARE
function middleWare(req, res, next) {
  const headerDetail = req.headers.authorization;

  if (!headerDetail) {
    return res.status(400).json({
      message: "missing header details",
    });
  }

  const token = headerDetail.split(" ")[1];

  if (!token) {
    return res.status(404).json({
      message: "you don't have a token",
    });
  }

  try {
    const decoded = jsonwebtoken.verify(token, jwtSecretKey);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      message: "invalid token or token is expired",
    });
  }
}

const PORT = env.appPort;
app.listen(PORT, () => {
  console.log(`Application running on localhost http://localhost:${PORT}`);
});
