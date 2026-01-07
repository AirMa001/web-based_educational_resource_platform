const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Register new user
// @route   POST /api/auth/register
const registerUser = async (req, res) => {
  const { email, password, role, name, studentClass, department, course } = req.body;

  try {
    if (!email || !password || !name) {
      return res.status(400).json({ message: 'Please add all required fields (email, password, name)' });
    }

    const userExists = await prisma.user.findUnique({
      where: { email },
    });

    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    let userRole = 'STUDENT';
    if (req.user && req.user.role === 'ADMIN' && role) {
        userRole = role; 
    } else if (role === 'LECTURER' || role === 'ADMIN') {
         return res.status(403).json({ message: 'Not authorized to set this role' });
    }

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: userRole,
        studentClass: userRole === 'STUDENT' ? studentClass : null,
        department: userRole === 'LECTURER' ? department : null,
        course: userRole === 'LECTURER' ? course : null,
      },
    });

    if (user) {
      res.status(201).json({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        token: generateToken(user.id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    console.error('[RegisterUser Error]:', error);
    res.status(500).json({ message: 'Server error during registration', error: error.message });
  }
};

// @desc    Login
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (user && (await bcrypt.compare(password, user.password))) {
      res.json({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        token: generateToken(user.id),
      });
    } else {
      res.status(400).json({ message: 'Invalid credentials' });
    }
  } catch (error) {
    console.error('[LoginUser Error]:', error);
    res.status(500).json({ message: 'Server error during login', error: error.message });
  }
};

// @desc    Get user data
const getMe = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        res.status(200).json(req.user);
    } catch (error) {
        console.error('[GetMe Error]:', error);
        res.status(500).json({ message: 'Server error fetching user data', error: error.message });
    }
};

// @desc    Get all users (Admin only)
const getUsers = async (req, res) => {
  try {
    const { role } = req.query;
    const where = role ? { role: role.toUpperCase() } : {};
    
    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        studentClass: true,
        department: true,
        course: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
    res.status(200).json(users);
  } catch (error) {
    console.error('[GetUsers Error]:', error);
    res.status(500).json({ message: 'Server error fetching users', error: error.message });
  }
};

// @desc    Update user details (Admin only)
// @route   PUT /api/auth/users/:id
const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, studentClass, department, course, role } = req.body; // Allow updating role? Usually risky, but admin can do it.

        const dataToUpdate = {
            name,
            email,
            // Only update fields relevant to role, or clear them if switching roles (complex, so let's stick to simple updates)
            studentClass: studentClass,
            department: department,
            course: course
        };

        if (role) dataToUpdate.role = role;

        const updatedUser = await prisma.user.update({
            where: { id },
            data: dataToUpdate,
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                studentClass: true,
                department: true,
                course: true
            }
        });

        res.status(200).json(updatedUser);
    } catch (error) {
        console.error('[UpdateUser Error]:', error);
        res.status(500).json({ message: 'Server error updating user', error: error.message });
    }
};

// @desc    Delete user
const deleteUser = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.id === req.user.id) {
        return res.status(400).json({ message: 'Cannot delete your own admin account' });
    }

    await prisma.user.delete({
      where: { id: req.params.id },
    });

    res.status(200).json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('[DeleteUser Error]:', error);
    res.status(500).json({ message: 'Server error deleting user', error: error.message });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
  getUsers,
  deleteUser,
  updateUser,
};