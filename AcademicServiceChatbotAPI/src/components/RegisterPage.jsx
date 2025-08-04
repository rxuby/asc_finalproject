import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { IoEyeOutline, IoEyeOffOutline } from "react-icons/io5";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";

// const api_path = import.meta.env.VITE_API_URL;
const RegisterPage = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    setErrorMessage("");
    setSuccessMessage("");
  }, [username, email, password, confirmPassword]);

  const isValidEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setErrorMessage("ยืนยันรหัสผ่านไม่ถูกต้อง");
      return;
    }
    if (!isValidEmail(email)) {
      setErrorMessage("กรุณากรอกอีเมลที่ถูกต้อง");
      return;
    }

    try {
      const response = await axios.post(
        `http://localhost:5002/api/requests/register-request`,
        {
          username,
          email,
          password,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (response.data.success) {
        setSuccessMessage("ลงทะเบียนสำเร็จ!");
        setUsername("");
        setEmail("");
        setPassword("");

        navigate("/login");
      } else {
        setErrorMessage(response.data.message || "ลงทะเบียนไม่สำเร็จ");
      }
    } catch (err) {
      console.error("Full error object:", err);
      console.error("Error response:", err.response);
      console.error("Error message:", err.message);

      if (err.response) {
        setErrorMessage(err.response.data.message || "ลงทะเบียนไม่สำเร็จ");
      } else if (err.request) {
        setErrorMessage("No response received from server");
      } else {
        setErrorMessage("Error setting up registration request");
      }
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#2438A7] w-screen">
      <div className="bg-white my-5 py-10 px-10 rounded-xl shadow-lg w-96">
        <h2 className="text-3xl mb-6 text-left text-[#2438A7]">ลงทะเบียน</h2>
        <form onSubmit={handleSubmit}>
          {errorMessage && <p className="text-red-500">{errorMessage}</p>}
          {successMessage && <p className="text-green-500">{successMessage}</p>}
          <div className="mb-4">
            <label className="block mb-1 font-light text-gray-400">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="border p-2 w-full rounded-lg focus:outline-gray-300 transition-colors duration-300"
            />
          </div>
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
          <div className="mb-4">
            <label className="block mb-1 font-light text-gray-400">
              Confirm Password
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="border p-2 w-full rounded-lg pr-10 focus:outline-gray-300 transition-colors duration-300"
              />
              <span
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-2 top-3 cursor-pointer"
              >
                {showConfirmPassword ? (
                  <IoEyeOffOutline className="text-gray-400 text-lg" />
                ) : (
                  <IoEyeOutline className="text-gray-400 text-lg" />
                )}
              </span>
            </div>
          </div>
          <div className="flex justify-center">
            <button
              type="submit"
              className="border bg-gradient-to-r from-[#2431a7] to-sky-600 shadow-lg text-white px-4 py-2 rounded-md w-full hover:opacity-95 transition-opacity duration-300"
            >
              Register
            </button>
          </div>
        </form>
        <div className="mt-4 text-right font-light text-[15px]">
          <Link to="/" className="text-gray-500 font-light">
            Already have an account?
          </Link>
          <Link
            to="/login"
            className="text-[#2438A7] hover:text-[#aab5f3] transition-colors duration-300"
          >
            Login
          </Link>
        </div>
      </div>
      <ToastContainer />
    </div>
  );
};

export default RegisterPage;
