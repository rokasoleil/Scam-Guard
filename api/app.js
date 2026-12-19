// Phish & Tell API
// Same risk rules as the extension, exposed over HTTP so other apps (e.g. an email client) can use them.
const express = require('express');
const cors = require('cors');
const Joi = require('joi');
const checkRisk = require('../extension/riskchecker');

const app = express();
app.use(cors()); // Allow all origins in development
app.use(express.json());

const urlSchema = Joi.object({
  url: Joi.string().required()
});

const emailSchema = Joi.object({
  sender: Joi.string().required(),
  subject: Joi.string().allow('').required(),
  body: Joi.string().allow('').default(''),
  links: Joi.array().items(Joi.string()).default([])
});

app.get('/', (req, res) => {
  res.json({ status: 'ok', endpoints: ['POST /check', 'POST /details'] });
});

// Check a single link
app.post('/check', (req, res) => {
  const { error, value } = urlSchema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });
  res.json(checkRisk(value.url));
});

// Check every link in an email and report the riskiest one
app.post('/details', (req, res) => {
  const { error, value } = emailSchema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  const results = value.links.map(link => checkRisk(link));
  const worst = results.reduce((a, b) => (b.score > a.score ? b : a), {
    score: 0, level: 'low', reasons: [], hostname: '', finalUrl: ''
  });

  res.json({ ...worst, links: results });
});

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`Phish & Tell API running on http://localhost:${PORT}`);
});
