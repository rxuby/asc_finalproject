import { useState, useEffect } from "react";
import { FaPlus, FaTrash } from "react-icons/fa";
import { GoPencil } from "react-icons/go";
import { ToastContainer, toast } from "react-toastify";
import Swal from "sweetalert2";
import "react-toastify/dist/ReactToastify.css";
import { IoEyeOutline, IoEyeOffOutline } from "react-icons/io5";
import bcrypt from "bcryptjs";

function Dashboard() {
  const [users, setUsers] = useState([]);
  const [showAddPopup, setShowAddPopup] = useState(false);
  const [showEditPopup, setShowEditPopup] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [registrationRequests, setRegistrationRequests] = useState([]);
  const [requests, setRequests] = useState([]);
  const [newUser, setNewUser] = useState({
    username: "",
    email: "",
    password: "",
    role: "Officer",
  });
  const fetchRegistrationRequests = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:5002/api/requests/registration-requests`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch registration requests");
      }

      const data = await response.json();
      setRegistrationRequests(data);
    } catch (error) {
      toast.error("Error fetching registration requests: " + error.message);
    }
  };
  const handleApproveRegistration = async (requestId) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:5002/api/requests/approve-registration/${requestId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (!response.ok) {
        throw new Error("Failed to approve registration");
      }

      const approvedUser = await response.json();
      setRegistrationRequests((requests) =>
        requests.filter((req) => req._id !== requestId)
      );
      setUsers((users) => [...users, approvedUser.user]);
      toast.success("อนุมัติคำร้องเรียบร้อยแล้ว!");
    } catch (error) {
      toast.error("Error approving registration: " + error.message);
    }
  };
  const handleRejectRegistration = async (requestId) => {
    Swal.fire({
      title: "คุณแน่ใจหรือไม่?",
      text: "คุณต้องการปฏิเสธคำร้องใช่หรือไม่?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#2438A7",
      cancelButtonColor: "#d5dbdb", //#d5dbdb
      confirmButtonText: "ยืนยัน",
      cancelButtonText: "ยกเลิก",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const token = localStorage.getItem("token");
          const response = await fetch(
            `http://localhost:5002/api/requests/reject-registration/${requestId}`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
            }
          );

          if (!response.ok) {
            throw new Error("Failed to reject registration");
          }
          setRegistrationRequests((requests) =>
            requests.filter((req) => req._id !== requestId)
          );
          toast.success("ปฏิเสธคำร้องเรียบร้อยแล้ว", {
            position: "top-right",
            autoClose: 3000,
          });
        } catch (error) {
          toast.error("เกิดข้อผิดพลาดในการปฏิเสธคำร้อง: " + error.message);
        }
      }
    });
  };

  const [currentUser, setCurrentUser] = useState(null);
  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    fetchRegistrationRequests();
  }, []);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:5002/api/users`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      const data = await response.json();
      setUsers(data);
    } catch (error) {
      toast.error("Error fetching users: " + error.message);
    }
  };

  const fetchRequests = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:5002/api/password-reset`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch requests");
      }

      const data = await response.json();
      setRequests(data.filter((request) => request.status === "pending"));
    } catch (error) {
      console.error("Error fetching requests:", error);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleEditUser = (user) => {
    setCurrentUser(user);
    setNewUser({
      username: user.username,
      email: user.email,
      password: "",
      role: user.role,
    });
    setShowEditPopup(true);
  };

  const handleUpdateUser = async () => {
    if (!newUser.username || !newUser.email) {
      toast.error("กรุณากรอกข้อมูลให้ครบถ้วน");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(newUser.email)) {
      toast.error("กรุณากรอกอีเมลให้ถูกต้อง");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:5002/api/users/${currentUser._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(newUser),
        }
      );
      if (!response.ok) {
        throw new Error("Failed to update user");
      }
      const updatedUser = await response.json();
      setUsers(
        users.map((user) => (user._id === currentUser._id ? updatedUser : user))
      );
      Swal.fire({
        icon: "success",
        title: "อัปเดตข้อมูลสำเร็จ!",
        confirmButtonText: "ตกลง",
        confirmButtonColor: "#2438A7",
      }).then(() => {
        window.location.reload();
      });
      setShowEditPopup(false);
      fetchUsers();
    } catch (error) {
      toast.error("เกิดข้อผิดพลาดในการอัปเดตผู้ใช้งาน: " + error.message);
    }
  };

  const handleDeleteUser = async (id) => {
    Swal.fire({
      title: "คุณแน่ใจหรือไม่?",
      text: "เมื่อลบแล้วจะไม่สามารถกู้คืนได้!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#2438A7",
      cancelButtonColor: "#d5dbdb", //#d5dbdb
      confirmButtonText: "ยืนยัน",
      cancelButtonText: "ยกเลิก",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const token = localStorage.getItem("token");
          const response = await fetch(
            `http://localhost:5002/api/users/${id}`,
            {
              method: "DELETE",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
            }
          );

          if (!response.ok) {
            throw new Error("Failed to delete user");
          }
          setUsers((users) => users.filter((user) => user._id !== id));
          toast.success("ลบผู้ใช้งานเรียบร้อยแล้ว", {
            position: "top-right",
            autoClose: 3000,
          });
        } catch (error) {
          toast.error("เกิดข้อผิดพลาดในการลบผู้ใช้งาน: " + error.message);
        }
      }
    });
  };

  return (
    <div className="p-5 h-screen w-screen overflow-auto">
      <h1 className="text-[2.5rem] font-bold mb-4  text-[#2438A7]">
        DASHBOARD
      </h1>

      <div className="border p-5 rounded-lg shadow-md">
        <table className="w-full table-fixed text-left">
          <thead>
            <tr className="text-lg text-[#2438A7] border-b ">
              <th className="w-1/4 p-2 ">ชื่อผู้ใช้</th>
              <th className="w-1/4 p-2">อีเมล</th>
              <th className="w-1/4 p-2">บทบาท</th>
              <th className="w-1/4 p-2">การจัดการ</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user._id}>
                <td className="w-1/4 p-3">{user.username}</td>
                <td className="w-1/4 p-3">{user.email}</td>
                <td className="w-1/4 p-3">{user.role}</td>
                <td className="w-1/4 p-3">
                  <div className="flex text-center">
                    <button
                      id="edit"
                      onClick={() => handleEditUser(user)}
                      className="text-[#2438A7] ml-3 mr-3 hover:text-[#aab5f3] transition-colors duration-300"
                    >
                      <GoPencil />
                    </button>
                    <button
                      onClick={() => handleDeleteUser(user._id)}
                      className="text-red-500"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="text-2xl font-bold mt-6 mb-4 text-[#2438A7]">
        คำร้องผู้ใช้งาน
      </h2>
      <div className="border p-5 rounded-lg shadow-md mt-5">
        <table className="w-full table-fixed text-left">
          <thead>
            <tr className="text-lg text-[#2438A7] border-b">
              <th className="w-1/4 p-2">ชื่อผู้ใช้</th>
              <th className="w-1/4 p-2">อีเมล</th>
              <th className="w-1/4 p-2">คำร้อง</th>
              <th className="w-1/4 p-2">จัดการคำร้อง</th>
            </tr>
          </thead>
          <tbody>
            {registrationRequests.map((request) => (
              <tr key={request._id}>
                <td className="w-1/4 p-3">{request.username}</td>
                <td className="w-1/4 p-3">{request.email}</td>
                <td className="w-1/4 p-3">{request.status}</td>
                <td className="w-1/4 p-3">
                  <button
                    onClick={() => handleApproveRegistration(request._id)}
                    className="bg-green-500 text-white px-2 py-1 rounded mr-2"
                  >
                    อนุมัติ
                  </button>
                  <button
                    onClick={() => handleRejectRegistration(request._id)}
                    className="bg-red-500 text-white px-2 py-1 rounded"
                  >
                    ปฏิเสธ
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showEditPopup && (
        <div className="fixed inset-0 flex justify-center items-center bg-black bg-opacity-50">
          <div className="bg-white p-8 rounded-xl shadow-md w-96">
            <h2 className="text-lg font-bold mb-4">แก้ไขผู้ใช้งาน</h2>
            <input
              type="text"
              placeholder="ชื่อผู้ใช้"
              value={newUser.username}
              onChange={(e) =>
                setNewUser({ ...newUser, username: e.target.value })
              }
              className="border rounded-lg p-3 mb-4 w-full focus:outline-gray-300 transition-colors duration-300"
            />
            <input
              type="email"
              placeholder="อีเมล"
              value={newUser.email}
              onChange={(e) =>
                setNewUser({ ...newUser, email: e.target.value })
              }
              className="border rounded-lg p-3 mb-4 w-full focus:outline-gray-300 transition-colors duration-300"
            />
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="รหัสผ่าน (หากต้องการเปลี่ยน)"
                value={newUser.password}
                onChange={(e) =>
                  setNewUser({ ...newUser, password: e.target.value })
                }
                className="border rounded-lg p-3 mb-4 w-full focus:outline-gray-300 transition-colors duration-300"
              />
              <span
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2 top-4 cursor-pointer"
              >
                {showPassword ? (
                  <IoEyeOffOutline className="text-gray-400 text-lg" />
                ) : (
                  <IoEyeOutline className="text-gray-400 text-lg" />
                )}
              </span>
            </div>
            <select
              value={newUser.role}
              onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
              className="border rounded-lg p-3 mb-4 w-full focus:outline-gray-300 transition-colors duration-300"
            >
              <option value="Officer">เจ้าหน้าที่</option>
              <option value="Admin">แอดมิน</option>
            </select>

            <div className="flex justify-end">
              <button
                onClick={handleUpdateUser}
                className="border border-[#2438A7] bg-[#2438A7] text-white px-4 py-2 rounded hover:bg-[#ffffff] hover:text-[#2438A7] hover:border hover:border-[#2438A7] transition-colors duration-300"
              >
                อัปเดต
              </button>
              <button
                onClick={() => setShowEditPopup(false)}
                className="text-white bg-gray-300 ml-2 px-4 py-2 border border-gray-300 rounded hover:bg-[#ffffff] hover:text-red-500 hover:border hover:border-red-500 transition-colors duration-300"
              >
                ยกเลิก
              </button>
            </div>
          </div>
        </div>
      )}

      <ToastContainer />
    </div>
  );
}
export default Dashboard;
