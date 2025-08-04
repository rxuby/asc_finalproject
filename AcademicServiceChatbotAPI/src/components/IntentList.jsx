import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import Modal from "./Modal";
import UpdateIntentForm from "./UpdateIntentForm";
import { FaTrash } from "react-icons/fa";
import { GoPencil } from "react-icons/go";
import { TiPlus } from "react-icons/ti";
import { MdClose } from "react-icons/md";
import { IoSearch } from "react-icons/io5";
import Swal from "sweetalert2";

const IntentList = () => {
  const [intents, setIntents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedIntent, setSelectedIntent] = useState(null);
  const [popupIntents, setPopupIntents] = useState([]);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [message, setMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [username, setUsername] = useState("");

  useEffect(() => {
    const fetchCategories = async () => {
      const response = await axios.get("http://localhost:5002/api/categories");
      setCategories(response.data);
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchIntents = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`http://localhost:5002/api/intents`);
        if (Array.isArray(response.data)) {
          setIntents((prev) => [...prev, ...response.data]);
        }
      } catch (error) {
        console.error("Error fetching intents:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchIntents();
  }, []);

  const handleCategoryClick = async (categoryId) => {
    try {
      const response = await axios.get(
        `http://localhost:5002/api/categories/${categoryId}`
      );
      setPopupIntents(response.data.intents);
      setSelectedCategory(categoryId);
      setIsPopupOpen(true);
    } catch (error) {
      console.error("Error fetching intents by category:", error);
    }
  };

  const handleDeleteIntent = async (intent) => {
    if (!intent || (!intent._id && !intent.dialogflowId)) {
      console.error("Error: Missing intent ID");
      Swal.fire("Error", "Intent ID is missing", "error");
      return;
    }
    const intentId = intent._id ? intent._id : intent.dialogflowId;

    const confirmDelete = await Swal.fire({
      title: "คุณแน่ใจหรือไม่?",
      text: "เมื่อลบแล้วจะไม่สามารถกู้คืนข้อมูลได้",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#2438A7",
      cancelButtonColor: "#d5dbdb", //#d5dbdb
      confirmButtonText: "ยืนยัน",
      cancelButtonText: "ยกเลิก",
      reverseButtons: true,
    });

    if (!confirmDelete.isConfirmed) return;

    try {
      const response = await axios.delete(
        `http://localhost:5002/api/intents/${intentId}`,
        {
          data: {
            username: username,
          },
        }
      );

      if (response.status === 200) {
        setIntents((prevIntents) =>
          prevIntents.filter((intent) => intent._id !== intentId)
        );

        Swal.fire("Deleted!", "ข้อมูลถูกลบเรียบร้อยแล้ว", "success");
      } else {
        console.error("Error deleting intent:", response.data.message);
        Swal.fire("Error", response.data.message, "error");
      }
    } catch (error) {
      console.error("Error deleting intent:", error);
      Swal.fire(
        "Error",
        error.response?.data?.message || "Failed to delete intent",
        "error"
      );
    }
  };

  const handleDeleteIntentFromCategory = async (intentId) => {
    Swal.fire({
      title: "คุณแน่ใจหรือไม่?",
      text: "คุณต้องการลบคำถามนี้ออกจากหมวดหมู่ใช่หรือไม่?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#2438A7",
      cancelButtonColor: "#d5dbdb",
      confirmButtonText: "ยืนยัน",
      cancelButtonText: "ยกเลิก",
      reverseButtons: true,
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          console.log("Selected Category:", selectedCategory);
          console.log("Intent ID:", intentId);

          const response = await axios.delete(
            `http://localhost:5002/api/categories/${selectedCategory}/intents/${intentId}`,
            {
              headers: {
                Authorization: `Bearer ${localStorage.getItem("token")}`,
              },
              data: {
                username: username,
              },
            }
          );

          console.log("Response:", response.data);

          setPopupIntents(
            popupIntents.filter((intent) => intent._id !== intentId)
          );
          Swal.fire(
            "ลบสำเร็จ!",
            "คำถามถูกลบออกจากหมวดหมู่เรียบร้อยแล้ว",
            "success"
          );
        } catch (error) {
          console.error("Error deleting intent from category:", error);
          Swal.fire(
            "ผิดพลาด!",
            error.response?.data?.message ||
              "ไม่สามารถลบคำถามออกจากหมวดหมู่ได้",
            "error"
          );
        }
      }
    });
  };
  const openModal = (intent) => {
    setSelectedIntent(intent);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedIntent(null);
  };

  const closePopup = () => {
    setIsPopupOpen(false);
    setPopupIntents([]);
  };
  useEffect(() => {
    // check from token
    const token = localStorage.getItem("token");
    if (token) {
      axios
        .post(
          `http://localhost:5002/api/check-auth`,
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        )
        .then((res) => {
          setUsername(res.data.username);
        })
        .catch((err) => {
          console.log(err);
        });
    }
  }, []);

  return (
    <div className="p-10 h-screen w-screen  overflow-auto flex flex-col content-center">
      {message && (
        <div className="p-3 bg-green-100 text-green-800 rounded-md mb-4">
          {message}
        </div>
      )}

      <div>
        <div className="flex items-center text-4xl font-medium mb-5">
          <h1 className="text-[#2438A7]">หมวดหมู่คำถาม</h1>
        </div>
        <br />
        <div className="flex justify-between items-end mb-5">
          <div className="relative w-52">
            <input
              type="text"
              placeholder="ค้นหา..."
              className=" appearance-none bg-transparent border-b-2 w-full text-gray-700 py-1 px-2 pr-10 leading-tight active:border-b active:border-gray-500 focus:border-gray-500 focus:outline-none transition-colors duration-300"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <IoSearch className="absolute right-2 bottom-2 transform  text-gray-400" />
          </div>
          <div className="flex justify-end mb-5">
            <div className="text-xl font-normal border bg-[#2438A7] text-white py-1 px-2 rounded-lg hover:bg-[#ffffff] hover:text-[#2438A7] hover:border hover:border-[#2438A7] transition-colors duration-300">
              <Link
                to="/categoryManagement"
                className=" flex gap-2 items-center py-2 px-5 "
              >
                เพิ่มหมวดหมู่
                <TiPlus size={25} />
              </Link>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories
            .filter((category) =>
              category.name.toLowerCase().includes(searchTerm.toLowerCase())
            )
            .map((category) => (
              <div key={category.id} className="hover:drop-shadow-xl">
                <button
                  className="categoryBtn text-left font-normal w-full px-5 py-6 rounded-2xl border-2 border-500 text-gray-700 hover:border-gray-400 hover:text-gray-500 uppercase text-lg tracking-wide overflow-hidden transition-all duration-200"
                  onClick={() => handleCategoryClick(category._id)}
                >
                  {category.name}
                </button>
              </div>
            ))}
        </div>
        {isPopupOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center w-full">
            <div className="bg-white p-5 rounded-lg shadow-lg h-2/3 overflow-y-auto w-4/6 relative left-14">
              <button
                className="absolute top-2 right-2 text-gray-600 hover:text-gray-800"
                onClick={closePopup}
              >
                <MdClose size={24} />
              </button>
              <h2 className="p-5 text-2xl text-[#2438A7] mb-3">รายการคำถาม</h2>
              {popupIntents.length > 0 ? (
                popupIntents.map((intent) => (
                  <div
                    key={intent._id}
                    className="p-5 py-3 flex justify-between items-center "
                  >
                    <span className="text-gray-700">{intent.displayName}</span>
                    <div className="flex">
                      <button
                        onClick={() => openModal(intent)}
                        className="text-[#2438A7] hover:text-blue-700 mr-2"
                      >
                        <GoPencil size={24} />
                      </button>
                      <button
                        className="text-red-500 hover:text-red-700"
                        onClick={() =>
                          handleDeleteIntentFromCategory(intent._id)
                        }
                      >
                        <FaTrash size={23} />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-2">ไม่มีคำถามในหมวดหมู่นี้</div>
              )}
            </div>
          </div>
        )}
      </div>
      <br />
      <br />
      <div className="flex items-center text-4xl font-medium mb-5">
        <h1 className="text-[#2438A7]">รายการคำถาม</h1>
      </div>
      <div className="flex justify-end mb-5">
        <div className="text-xl font-normal border bg-[#2438A7] text-white py-1 px-2 rounded-lg hover:bg-[#ffffff] hover:text-[#2438A7] hover:border hover:border-[#2438A7] transition-colors duration-300">
          <Link to="/CreateIntents" className="flex gap-2 py-2 px-5">
            สร้างคำถาม
            <TiPlus size={25} />
          </Link>
        </div>
      </div>
      <div className="min-w-full ">
        <div>
          {intents
            .filter((intent) =>
              intent.displayName
                .toLowerCase()
                .includes(searchTerm.toLowerCase())
            )
            .map((intent) => (
              <div
                key={intent._id}
                className="flex justify-between items-center py-4 px-4 mb-3 border rounded-2xl"
              >
                <div className="flex-grow text-gray-600">
                  {intent.displayName}
                </div>
                <div className="flex">
                  <button
                    onClick={() => openModal(intent)}
                    className="text-[#2438A7] hover:text-blue-700"
                  >
                    <GoPencil size={24} />
                  </button>
                  <button
                    className="text-red-500 hover:text-red-700 ml-4"
                    onClick={() => handleDeleteIntent(intent)}
                  >
                    <FaTrash size={23} />
                  </button>
                </div>
              </div>
            ))}
        </div>
      </div>
      {loading && <div className="text-center">Loading...</div>}
      {isModalOpen && (
        <Modal isOpen={isModalOpen} onClose={closeModal}>
          <UpdateIntentForm intent={selectedIntent} onClose={closeModal} />
        </Modal>
      )}
    </div>
  );
};

export default IntentList;
