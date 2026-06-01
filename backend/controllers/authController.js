const User = require("../models/User");
const { generateToken } = require("../utils/jwt");

const getAdminCredentials = () => ({
  email: process.env.ADMIN_EMAIL || "admin@example.com",
  password: process.env.ADMIN_PASSWORD || "admin123",
});

const serializeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  status: user.status,
  avatar: user.avatar,
});

// @desc    Register user
// @route   POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: "User already exists" });
    }

    user = new User({ name, email, password });
    await user.save();

    const token = generateToken(user._id);
    res.status(201).json({
      token,
      user: serializeUser(user),
    });
  } catch (error) {
    console.error("Auth register error:", error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const adminCredentials = getAdminCredentials();
    const isAdminLogin =
      email.toLowerCase() === adminCredentials.email.toLowerCase() &&
      password === adminCredentials.password;

    if (isAdminLogin) {
      let adminUser = await User.findOne({
        email: adminCredentials.email,
      }).select("+password");

      if (!adminUser) {
        adminUser = await User.create({
          name: "Admin",
          email: adminCredentials.email,
          password: adminCredentials.password,
          role: "admin",
          status: "online",
        });
      } else if (adminUser.role !== "admin") {
        adminUser.role = "admin";
        await adminUser.save();
      }

      const token = generateToken(adminUser._id);
      return res.json({
        token,
        user: serializeUser(adminUser),
      });
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = generateToken(user._id);
    res.json({
      token,
      user: serializeUser(user),
    });
  } catch (error) {
    console.error("Auth login error:", error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.userId).populate("teams");
    res.json(user);
  } catch (error) {
    console.error("Auth me error:", error);
    res.status(500).json({ message: error.message });
  }
};
// @route   PUT /api/auth/profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, title, department, statusMessage, workingHours } = req.body;

    const user = await User.findByIdAndUpdate(
      req.userId,
      {
        name,
        title,
        department,
        statusMessage,
        workingHours,
        updatedAt: Date.now(),
      },
      { new: true },
    );

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
