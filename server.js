const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'expenses.json');

// Ensure data directory and file exist
if (!fs.existsSync(path.join(__dirname, 'data'))) {
  fs.mkdirSync(path.join(__dirname, 'data'), { recursive: true });
}
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify([]));
}

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function readExpenses() {
  try { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); } catch { return []; }
}
function saveExpenses(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// GET all expenses
app.get('/api/expenses', (req, res) => {
  res.json(readExpenses());
});

// POST add expense
app.post('/api/expenses', (req, res) => {
  const { person, category, amount, note } = req.body;
  if (!person || !category || !amount) {
    return res.status(400).json({ error: 'بيانات ناقصة' });
  }
  const expenses = readExpenses();
  const newExpense = {
    id: Date.now(),
    person,
    category,
    amount: parseFloat(amount),
    note: note || '',
    date: new Date().toISOString()
  };
  expenses.push(newExpense);
  saveExpenses(expenses);
  res.json(newExpense);
});

// DELETE expense
app.delete('/api/expenses/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const expenses = readExpenses().filter(e => e.id !== id);
  saveExpenses(expenses);
  res.json({ ok: true });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
