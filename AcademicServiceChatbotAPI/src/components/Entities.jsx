import { useState, useEffect } from "react";
import { GoPencil } from "react-icons/go";
import { FaTrash } from "react-icons/fa";
import { Link } from "react-router-dom";
import axios from "axios";
import Modal from "./Modal";
import UpdateEntityForm from "./UpdateEntityForm";
import { TiPlus } from "react-icons/ti";
import { IoSearch } from "react-icons/io5";
import Swal from "sweetalert2";
import { CiCircleAlert } from "react-icons/ci";

function Entities() {
  const [entities, setEntities] = useState([]);
  const [selectedEntity, setSelectedEntity] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [username, setUsername] = useState("");

  useEffect(() => {
    const fetchEntities = async () => {
      try {
        const response = await axios.get(
          "http://localhost:5002/api/entity-types/dialogflow"
        );
        setEntities(response.data);
      } catch (error) {
        console.error("Error fetching entities:", error);
      }
    };

    fetchEntities();
  }, []);

  const handleEdit = (entity) => {
    if (!entity.id) {
      console.error("Error: Entity ID is undefined.");
      return;
    }
    setSelectedEntity(entity);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    Swal.fire({
      title: "คุณแน่ใจหรือไม่?",
      text: "เมื่อลบแล้วจะไม่สามารถกู้คืนข้อมูลได้",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#2438A7",
      cancelButtonColor: "#d5dbdb", //#d5dbdb
      confirmButtonText: "ยืนยัน",
      cancelButtonText: "ยกเลิก",
      reverseButtons: true,
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await axios.delete(
            `http://localhost:5002/api/entity-types/dialogflow/${id}`,
            {
              data: { username: username },
            }
          );

          setEntities(entities.filter((entity) => entity._id !== id));

          Swal.fire({
            title: "ลบสำเร็จ!",
            text: "ข้อมูลถูกลบเรียบร้อยแล้ว",
            icon: "success",
            confirmButtonText: "ตกลง",
          }).then(() => {
            window.location.reload(); // รีโหลดหน้า
          });
        } catch (error) {
          console.error("Error deleting entity:", error);
          Swal.fire({
            title: "เกิดข้อผิดพลาด!",
            text: "ไม่สามารถลบข้อมูลได้",
            icon: "error",
            confirmButtonText: "ตกลง",
          });
        }
      }
    });
  };
  const filterEntities = entities.filter(
    (entity) =>
      entity.displayName &&
      entity.displayName.toLowerCase().includes(searchTerm.toLowerCase())
  );
  useEffect(() => {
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
      <div className="flex-col items-center text-4xl font-medium mb-55">
        <h1 className="text-[#2438A7]">คีย์เวิร์ด</h1>
        <div className="flex font-light text-[17px] text-[#2438A7] mt-2">
          <p className="flex items-center gap-2">
            {" "}
            <CiCircleAlert />{" "}
            คีย์เวิร์ดคือคำหรือกลุ่มคำที่ช่วยให้ระบบเข้าใจความหมายของข้อความที่ผู้ใช้ป้อนเข้ามา
            เช่น “calendar” อาจใช้แทนคำว่า “ปฏิทิน” หรือ “ตารางเวลา”
            ได้เมื่อผู้ใช้พิมพ์คำที่เกี่ยวข้องระบบก็จะสามารถจับใจความและตอบคำถามได้ตรงจุด
          </p>
        </div>
      </div>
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
        <Link
          to="/CreateEntities"
          className="flex items-center gap-2 mt-6 text-xl font-normal border bg-[#2438A7] text-white py-3 px-5 rounded-lg hover:bg-[#ffffff] hover:text-[#2438A7] hover:border hover:border-[#2438A7] transition-colors duration-300"
        >
          เพิ่มคีเวิร์ด <TiPlus size={25} />
        </Link>
      </div>
      <div className="min-w-full">
        {filterEntities.length === 0 ? (
          <p className="text-gray-500 text-center">No entities found.</p>
        ) : (
          filterEntities.map((entity) => (
            <div
              key={entity.id}
              className="flex justify-between items-center py-4 px-4 mb-3 border rounded-2xl text-gray-500"
            >
              <div>
                <h2 className="text-lg ">{entity.displayName}</h2>
              </div>
              <div className="flex items-center">
                <GoPencil
                  className="text-[#2438A7] hover:text-blue-700 w-6 h-6 inline cursor-pointer mr-3"
                  onClick={() => handleEdit(entity)}
                />
                <FaTrash
                  className=" w-6 h-6 inline text-red-500 hover:text-red-700 cursor-pointer"
                  onClick={() => handleDelete(entity.id)}
                />
              </div>
            </div>
          ))
        )}
      </div>
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        {selectedEntity && (
          <UpdateEntityForm
            entity={selectedEntity}
            onClose={() => setIsModalOpen(false)}
          />
        )}
      </Modal>
    </div>
  );
}

export default Entities;
