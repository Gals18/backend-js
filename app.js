// Baris 1: Panggil library dotenv dan jalankan fungsi config()-nya
require("dotenv").config();

const express = require("express");
const jwt = require("jsonwebtoken");


const app = express();
app.use(express.json()); // Supaya server bisa baca data JSON

const SECRET_KEY = process.env.SECRET_KEY;
const users = [
   { username: process.env.ADMIN_USER, password: process.env.ADMIN_PASS }
];

// 1. Jalur Tes (Cek server)
app.get("/", (req, res) => {
	res.send("Server sudah hidup!");
});

// 2. Jalur Login (Untuk dapat Token)
app.post("/login", (req, res) => {
	const { username, password } = req.body;

	if (!username || !password) {
		return res.status(400).json({ message: "username dan password wajib diisi" });
	}

	const userFound = users.find((u) => u.username === username && u.password === password);

	if (!userFound) {
		return res.status(401).json({ message: "username dan password salah" });
	}

	const token = jwt.sign({ name: username }, SECRET_KEY, { expiresIn: "1h" });

	res.json({
		message: "Login berhasil",
		token,
	});
});

// 3. Jalur Rahasia (Hanya bisa dibuka pakai Token)
app.get("/rahasia", (req, res) => {
	const authHeader = req.headers["authorization"];

	// ✅ CEK HEADER
	if (!authHeader || !authHeader.startsWith("Bearer ")) {
		return res.status(401).json({ message: "Authorization header tidak valid" });
	}

	const token = authHeader.split(" ")[1];

	jwt.verify(token, SECRET_KEY, (err, decoded) => {
		if (err) {
			return res.status(403).json({ message: "Token tidak valid atau expired" });
		}

		res.json({
			message: "Selamat! Kamu masuk area rahasia",
			data: decoded,
		});
	});
});

// 4. Gunakan PORT dari .env
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server lari di http://localhost:${PORT}`));
