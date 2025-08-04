import axios from "axios";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { IoEyeOutline, IoEyeOffOutline } from "react-icons/io5";
import PropTypes from "prop-types";

const LoginForm = ({ setRole }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`http://localhost:5002/api/login`, {
        email,
        password,
      });

      if (response.data.token) {
        localStorage.setItem("role", response.data.role);
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("username", response.data.username);
        setRole(response.data.role);
        if (response.data.role === "admin") {
          navigate("/Dashboard"); 
        } else if (response.data.role === "officer") {
          navigate("/Intents"); 
        }
      } else {
        setError(response.data.message || "Login failed");
      }
    } catch (err) {
      console.error("Error during login:", err);
      const errorMessage =
        err.response?.data?.message ||
        "Login failed. Please check your credentials and try again.";
      setError(errorMessage);
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "ไม่พบผู้ใช้งาน" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "รหัสผ่านไม่ถูกต้อง" });
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#2438A7] w-screen">
      <div className="bg-white py-10 px-10 rounded-xl shadow-lg w-96">
        <h2 className="text-3xl mb-6 text-left text-[#2438A7]">เข้าสู่ระบบ</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block mb-1 font-light text-gray-400">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="border p-2 w-full rounded-lg focus:outline-gray-300 transition-colors duration-300"
            />
          </div>
          <div className="mb-4">
            <label className="block mb-1 font-light text-gray-400">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="border p-2 w-full rounded-lg pr-10 focus:outline-gray-300 transition-colors duration-300"
              />
              <span
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2 top-3 cursor-pointer"
              >
                {showPassword ? (
                  <IoEyeOffOutline className="text-gray-400 text-lg" />
                ) : (
                  <IoEyeOutline className="text-gray-400 text-lg" />
                )}
              </span>
            </div>
          </div>
          <div className="flex justify-center mt-5">
            <button
              type="submit"
              className="bg-gradient-to-r from-[#2431a7] to-sky-600 shadow-lg text-white px-4 py-[10px] rounded-md w-full hover:opacity-95 transition-opacity duration-300"
            >
              Login
            </button>
          </div>

          <div className="mt-2 text-center font-light text-[15px]">
            <Link to="/register" className="text-gray-500 font-light">
              Don&apos;t have an account?{" "}
            </Link>{" "}
            <Link
              to="/register"
              className="text-[#2438A7] hover:text-[#aab5f3] transition-colors duration-300"
            >
              Register
            </Link>
          </div>
        </form>
        {error && <p className="text-red-500 mt-2">{error}</p>}
        <div className="mt-2 text-center font-light text-[15px]">
          <Link to="/forgot-password" className="text-gray-400 font-light">
            Forgot Password?
          </Link>
        </div>
      </div>
    </div>
  );
};
LoginForm.propTypes = {
  setRole: PropTypes.func.isRequired,
};

export default LoginForm;
