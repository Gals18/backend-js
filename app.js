// Baris 1: Panggil library dotenv dan jalankan fungsi config()-nya
require('dotenv').config();
console.log("Cek Secret Key:", process.env.SECRET_KEY);
const express = require('express');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json()); // Supaya server bisa baca data JSON

const SECRET_KEY = process.env.SECRET_KEY;
// DATA USER (Simulasi database sementara)
const users = [
    { username: process.env.ADMIN_USER, 
      password: process.env.ADMIN_PASS }
];

// 1. Jalur Tes (Cek server)
app.get('/', (req, res) => {
    res.send("Server sudah hidup!");
});

// 2. Jalur Login (Untuk dapat Token)
app.post('/login', (req, res) => {
    const { username, password } = req.body;

    // Cari user di 'database' sementara kita
    const userFound = users.find(u => u.username === username && u.password === password);

    if (userFound) {
        // Jika ketemu, buatkan token
        const token = jwt.sign({ name: username }, SECRET_KEY, { expiresIn: '1h' });
        return res.json({ message: "Login Berhasil!", token: token });
    }

    res.status(401).json({ message: "User tidak ditemukan!" });
});

// 3. Jalur Rahasia (Hanya bisa dibuka pakai Token)
app.get('/rahasia', (req, res) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).send("Mana tokennya?");

    jwt.verify(token, SECRET_KEY, (err, decoded) => {
        if (err) return res.status(403).send("Token salah/expired!");
        res.json({ message: "Selamat! Kamu masuk area rahasia", data: decoded });
    });
});

// 4. Gunakan PORT dari .env
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server lari di http://localhost:${PORT}`));