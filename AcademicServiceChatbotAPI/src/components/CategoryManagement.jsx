import { useState, useEffect } from "react";
import axios from "axios";
import { Modal } from "antd";
import { FaTrash } from "react-icons/fa";
import { GoPencil } from "react-icons/go";
import { IoSearch } from "react-icons/io5";
import Swal from "sweetalert2";

const CategoryManagement = () => {
  const [intents, setIntents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedIntentsForCreate, setSelectedIntentsForCreate] = useState([]);
  const [selectedIntentsForEdit, setSelectedIntentsForEdit] = useState([]);
  const [searchTermCreate, setSearchTermCreate] = useState("");
  const [searchTermEdit, setSearchTermEdit] = useState("");

  useEffect(() => {
    const fetchIntents = async () => {
      const response = await axios.get("http://localhost:5002/api/intents");
      setIntents(response.data);
    };
    fetchIntents();
  }, []);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axios.get(
          "http://localhost:5002/api/categories"
        );
        setCategories(response.data);
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };
    fetchCategories();
  }, []);

  const handleEditCategory = (category) => {
    setSelectedCategory(category);
    setSelectedIntentsForEdit(category.intents.map((intent) => intent._id));
    setIsEditModalOpen(true);
  };

  const handleIntentSelectionForCreate = (intentId) => {
    setSelectedIntentsForCreate((prevSelectedIntents) =>
      prevSelectedIntents.includes(intentId)
        ? prevSelectedIntents.filter((id) => id !== intentId)
        : [...prevSelectedIntents, intentId]
    );
  };

  const handleIntentSelectionForEdit = (intentId) => {
    setSelectedIntentsForEdit((prevSelectedIntents) =>
      prevSelectedIntents.includes(intentId)
        ? prevSelectedIntents.filter((id) => id !== intentId)
        : [...prevSelectedIntents, intentId]
    );
  };

  const handleInputChange = (event) => {
    setNewCategory(event.target.value);
  };

  const handleCreateCategory = async () => {
    if (newCategory.trim() === "") {
      Swal.fire("Error", "กรุณาใส่ชื่อหมวดหมู่", "error");
      return;
    }

    try {
      const response = await axios.post(
        "http://localhost:5002/api/categories",
        {
          name: newCategory,
          intents: selectedIntentsForCreate,
        }
      );

      if (selectedIntentsForCreate.length > 0) {
        await axios.put(
          `http://localhost:5002/api/categories/${response.data._id}/assign-intents`,
          {
            intentIds: selectedIntentsForCreate,
          }
        );
      }
      const updatedCategories = await axios.get(
        "http://localhost:5002/api/categories"
      );
      setCategories(updatedCategories.data);

      setNewCategory("");
      setSelectedIntentsForCreate([]);
      Swal.fire("success!", "สร้างหมวดหมู่สำเร็จ!", "success");
    } catch (error) {
      console.error("Error creating category or assigning intents:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "สร้างหมวดหมู่ไม่่สำเร็จ กรุณาลองใหม่อีกรอบ",
      });
    }
  };

  const confirmDeleteCategory = (categoryId) => {
    Swal.fire({
      title: "คุณแน่ใจหรือไม่?",
      text: "หากลบแล้วจะไม่สามารถกู้คืนได้!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#2438A7",
      cancelButtonColor: "#d5dbdb",
      confirmButtonText: "ใช่, ลบเลย!",
      cancelButtonText: "ยกเลิก",
    }).then((result) => {
      if (result.isConfirmed) {
        handleDeleteCategory(categoryId);
      }
    });
  };

  const handleDeleteCategory = async (categoryId) => {
    try {
      await axios.delete(`http://localhost:5002/api/categories/${categoryId}`);
      setCategories(
        categories.filter((category) => category._id !== categoryId)
      );
      Swal.fire("Deleted!", "หมวดหมู่ถูกลบแล้ว.", "success");
    } catch (error) {
      console.error("Error deleting category:", error);
      Swal.fire("Error", "ลบหมวดหมู่ไม่สำเร็จ.", "error");
    }
  };

  const handleUpdateCategory = async () => {
    if (!selectedCategory) {
      Swal.fire({ icon: "error", title: "กรุณาเลือกหมวดหมู่" });
      return;
    }

    try {
      await axios.put(
        `http://localhost:5002/api/categories/${selectedCategory._id}/assign-intents`,
        {
          intentIds: selectedIntentsForEdit, // ใช้ selectedIntentsForEdit
        }
      );

      Swal.fire("Success!", "อัปเดตหมวดหมู่สำเร็จ!", "success").then(() => {
        window.location.reload();
      });
    } catch (error) {
      console.error("Error updating category:", error);
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด",
        text: "โปรดลองอีกครั้ง",
      });
    }
  };

  const filteredIntentsForCreate = intents.filter((intent) =>
    intent.displayName.toLowerCase().includes(searchTermCreate.toLowerCase())
  );

  const filteredIntentsForEdit = intents.filter((intent) =>
    intent.displayName.toLowerCase().includes(searchTermEdit.toLowerCase())
  );

  return (
    <div className="w-full p-10 h-auto overflow-auto flex flex-col content-center">
      <div className="flex items-center text-4xl font-medium mb-5">
        <h1 className="text-[#2438A7] mb-5">เพิ่มหมวดหมู่ใหม่</h1>
      </div>

      <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 ">
        {categories.length > 0 ? (
          categories.map((category) => (
            <li
              className="flex justify-between categoryBtn text-left font-normal w-full h-20 px-5 py-4 rounded-2xl border-2 border-500 text-gray-400 hover:border-gray-400 hover:text-gray-500 uppercase text-lg tracking-wide overflow-hidden transition-all duration-200"
              key={category._id}
            >
              <span className="flex items-center font-bold text-lg">
                {category.name}
              </span>
              <div className="flex items-center">
                <button
                  id="buttonEditCategory"
                  onClick={() => handleEditCategory(category)}
                  className="text-[#2438A7] font-bold mx-2"
                >
                  <GoPencil size={25} />
                </button>
                <button
                  id="buttonDeleteCategory"
                  onClick={() => confirmDeleteCategory(category._id)}
                  className=" text-red-600 font-bold"
                >
                  <FaTrash size={25} />
                </button>
              </div>
            </li>
          ))
        ) : (
          <p>No categories found</p>
        )}
      </ul>

      <Modal
        title={
          <span style={{ color: "#2438A7", fontSize: "25px" }}>
            แก้ไขหมวดหมู่ : {selectedCategory?.name}
          </span>
        }
        open={isEditModalOpen}
        onCancel={() => setIsEditModalOpen(false)}
        width={1000}
        footer={[
          <button
            key="cancel"
            onClick={() => setIsEditModalOpen(false)}
            className="bg-gray-300 text-gray-700 px-4 py-2 rounded mr-2"
          >
            ยกเลิก
          </button>,
          <button
            key="submit"
            onClick={handleUpdateCategory}
            className="bg-[#2438A7] text-white px-4 py-2 rounded"
          >
            บันทึก
          </button>,
        ]}
      >
        <div className="flex justify-between">
          <h3 className="text-lg text-[#2438A7] mb-2">
            เลือกรายการคำถามที่ต้องการเพิ่มเข้าหมวดหมู่
          </h3>
          <div className=" relative w-52 mb-5 mr-5">
            <input
              type="text"
              placeholder="ค้นหา..."
              value={searchTermEdit}
              onChange={(e) => setSearchTermEdit(e.target.value)}
              className=" appearance-none bg-transparent border-b-2 w-full text-gray-700 py-1 px-2 pr-10 leading-tight active:border-b active:border-gray-500 focus:border-gray-500 focus:outline-none transition-colors duration-300"
            />{" "}
            <IoSearch className="absolute right-2 bottom-2 transform  text-gray-400" />
          </div>{" "}
        </div>
        <div className="gap-4 h-[300px] overflow-auto p-3 border-2 rounded-[1.7em]">
          {filteredIntentsForEdit.map((intent) => (
            <div
              id="slectEditCategory"
              key={intent.id}
              className="flex items-center py-4 px-4 mb-3 border rounded-2xl text-gray-500"
            >
              <input
                type="checkbox"
                className="cursor-pointer ml-1 mr-5"
                style={{
                  width: "20px",
                  height: "20px",
                  cursor: "pointer",
                  borderRadius: "30px",
                }}
                checked={selectedIntentsForEdit.includes(intent._id)}
                onChange={() => handleIntentSelectionForEdit(intent._id)}
              />
              <label>{intent.displayName}</label>
            </div>
          ))}
        </div>
      </Modal>

      <div className="my-10 flex items-center gap-2 ">
        <label className="text-2xl text-[#2438A7]">ชื่อ</label>
        <input
          type="text"
          value={newCategory}
          onChange={handleInputChange}
          placeholder="ชื่อหมวดหมู่"
          className="w-full px-4 py-4 border border-gray-300 rounded-lg  focus:outline-gray-400  shadow-sm"
        />

        <button
          onClick={handleCreateCategory}
          className="text-xl font-normal border  bg-[#2438A7] text-white py-3 px-6 rounded-lg hover:bg-[#ffffff] hover:text-[#2438A7] hover:border hover:border-[#2438A7] transition-colors duration-300"
        >
          บันทึก
        </button>
      </div>

      <div className="flex justify-between">
        <h2 className="text-[1.5em] text-[#2438A7] mb-5">
          เลือกรายการคำถามที่ต้องการเพิ่มเข้าหมวดหมู่
        </h2>
        <div className="relative w-52 mb-5 mr-5">
          <input
            type="text"
            placeholder="ค้นหา..."
            value={searchTermCreate}
            onChange={(e) => setSearchTermCreate(e.target.value)}
            className=" appearance-none bg-transparent border-b-2 w-full text-gray-700 py-1 px-2 pr-10 leading-tight active:border-b active:border-gray-500 focus:border-gray-500 focus:outline-none transition-colors duration-300"
          />
          <IoSearch className="absolute right-2 bottom-3 transform  text-gray-400" />
        </div>
      </div>
      <div className=" gap-4 h-auto overflow-auto p-3  border-2 rounded-[1.7em]">
        {filteredIntentsForCreate.length > 0 ? (
          filteredIntentsForCreate.map((intent) => (
            <div
              key={intent.id}
              className="flex items-center py-4 px-4 mb-3 border rounded-2xl text-gray-500"
            >
              <input
                style={{
                  width: "20px",
                  height: "20px",
                  cursor: "pointer",
                  borderRadius: "30px",
                }}
                className="cursor-pointer ml-1 mr-5"
                type="checkbox"
                checked={selectedIntentsForCreate.includes(intent._id)}
                onChange={() => handleIntentSelectionForCreate(intent._id)}
              />
              <label>{intent.displayName}</label>
            </div>
          ))
        ) : (
          <p>No intents available</p>
        )}
      </div>
    </div>
  );
};

export default CategoryManagement;
