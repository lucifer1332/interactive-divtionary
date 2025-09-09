const express = require('express');
const fetch = require('node-fetch');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.post('/api/translate', async (req, res) => {
  try {
    const { text, target } = req.body;
    if (!text || !target) return res.status(400).json({ error: 'متن یا زبان مقصد موجود نیست' });

    const apiKey = process.env.GOOGLE_API_KEY;
    if (!apiKey) return res.status(500).json({ error: 'کلید GOOGLE_API_KEY در سرور تنظیم نشده' });

    const url = `https://translation.googleapis.com/language/translate/v2?key=${apiKey}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ q: text, target })
    });

    const data = await response.json();
    if (data.error) return res.status(400).json(data);

    res.json({ translatedText: data.data.translations[0].translatedText });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'خطا در ترجمه' });
  }
});

app.get('/', (req, res) => res.send('Interactive Dictionary Server is running.'));

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
