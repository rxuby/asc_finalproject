import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const navigate = useNavigate();
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`http://localhost:5002/api/forgot-password`, { email });

      setEmail("");
      toast.success("ลิงก์รีเซ็ตรหัสผ่านถูกส่งไปที่อีเมลของคุณ");

      await new Promise((resolve) => setTimeout(resolve, 1000));
      navigate("/login");
    } catch (error) {
      setErrorMessage("เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#2438A7] w-screen">
      <div className="bg-white py-10 px-10 rounded-xl shadow-lg w-[26rem]">
        <h2 className="text-3xl text-left text-[#2438A7]">ลืมรหัสผ่าน</h2>
        <h4 className="text-base  font-light mb-5 text-left text-[#2438A7] ">
          กรุณาป้อนอีเมลของคุณเพื่อรับลิงก์รีเซ็ตรหัสผ่าน
        </h4>
        <form onSubmit={handleSubmit}>
          <label className="block mb-1 font-light text-gray-400">Email</label>
          <div className="relative">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="border p-2 w-full rounded-lg pr-10 focus:outline-gray-300 transition-colors duration-300"
            />
          </div>
          <div className="flex justify-center mt-5">
            <button
              type="submit"
              disabled={loading}
              className={`bg-gradient-to-r from-[#2431a7] to-sky-600 shadow-lg text-white px-4 py-[10px] rounded-md w-full transition-opacity duration-300 
    ${loading ? "opacity-50 cursor-not-allowed" : "hover:opacity-95"}`}
            >
              {loading ? "กำลังส่ง..." : "Submit"}
            </button>
          </div>
        </form>
      </div>
      <ToastContainer />
    </div>
  );
}
