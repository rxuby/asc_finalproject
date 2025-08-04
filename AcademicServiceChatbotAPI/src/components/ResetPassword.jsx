import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import { TbBookmarkMinus } from "react-icons/tb";
import { IoEyeOutline, IoEyeOffOutline } from "react-icons/io5";
import { useNavigate } from "react-router-dom";

const ResetPassword = () => {
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [searchParams] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const urlToken = searchParams.get("token");
    setToken(urlToken || "");
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post("http://localhost:5002/api/reset-password", {
        token,
        newPassword: password,
      });
      navigate("/login");
    } catch (error) {
      console.error(
        "Error จาก Backend:",
        error.response?.data || error.message
      );
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#2438A7] w-screen">
      <div className="bg-white py-10 px-10 rounded-xl shadow-lg w-96">
        <h2 className="text-3xl mb-5 text-left text-[#2438A7]">
          ตั้งค่ารหัสผ่านใหม่
        </h2>
        <form onSubmit={handleSubmit}>
          <label className="block mb-1 font-light text-gray-400">
            New Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="border p-2 w-full rounded-lg pr-10 focus:outline-gray-300 transition-colors duration-300"
            />
            <button
              type="button"
              className="absolute right-3 top-3 text-gray-500"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <IoEyeOffOutline size={20} className="text-gray-400 text-lg" />
              ) : (
                <IoEyeOutline size={20} className="text-gray-400 text-lg" />
              )}
            </button>
          </div>
          <div className="flex justify-center mt-5">
            <button
              type="submit"
              className="bg-gradient-to-r from-[#2431a7] to-sky-600 shadow-lg text-white px-4 py-[10px] rounded-md w-full hover:opacity-95 transition-opacity duration-300"
            >
              Reset Password
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;
