const express = require("express");
const fs = require("fs");

const app = express();
app.use(express.json());

const PORT = 3000;
const FILE = "books.json";

if (!fs.existsSync(FILE)) {
  fs.writeFileSync(FILE, "[]");
}

function readBooks() {
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf-8"));
  } catch (e) {
    return [];
  }
}

function writeBooks(data) {
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

app.get("/books", (req, res) => {
  res.json(readBooks());
});

app.get("/books/:id", (req, res) => {
  const books = readBooks();
  const book = books.find(b => b.id === req.params.id);
  if (!book) return res.status(404).json({ message: "Kitob topilmadi" });
  res.json(book);
});

app.post("/books", (req, res) => {
  const { title, author, year } = req.body;
  if (!title || !author || !year) {
    return res.status(400).json({ message: "title, author va year majburiy" });
  }

  const newBook = {
    id: Math.random().toString(36).substr(2, 9),
    title,
    author,
    year: Number(year)
  };

  const books = readBooks();
  books.push(newBook);
  writeBooks(books);

  res.status(201).json(newBook);
});

app.put("/books/:id", (req, res) => {
  const { title, author, year } = req.body;
  const books = readBooks();
  const index = books.findIndex(b => b.id === req.params.id);

  if (index === -1) return res.status(404).json({ message: "Kitob topilmadi" });
  if (!title || !author || !year) {
    return res.status(400).json({ message: "title, author va year majburiy" });
  }

  books[index] = { id: req.params.id, title, author, year: Number(year) };
  writeBooks(books);

  res.json(books[index]);
});

app.delete("/books/:id", (req, res) => {
  const books = readBooks();
  const index = books.findIndex(b => b.id === req.params.id);

  if (index === -1) return res.status(404).json({ message: "Kitob topilmadi" });

  books.splice(index, 1);
  writeBooks(books);

  res.json({ message: "Kitob o‘chirildi" });
});

app.listen(PORT, () => console.log(` Server http://localhost:${PORT} da ishlayapti`));
