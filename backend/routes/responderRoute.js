const express = require('express');
const router = express.Router();

router.post('/register', (req, res) => {
  res.send('Responder registered');
});

module.exports = router;