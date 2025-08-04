const express = require('express');
const { addOfficerEmail } = require('../controllers/usersController');

const router = express.Router();

router.post('/', addOfficerEmail); 

module.exports = router;