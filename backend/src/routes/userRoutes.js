const express = require('express');
const { getUsers, createAuthorityOrUser, updateUser, deleteUser } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorize('admin'));
router.get('/', getUsers);
router.post('/', createAuthorityOrUser);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);

module.exports = router;
