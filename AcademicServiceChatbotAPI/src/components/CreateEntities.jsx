import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { FaPlus, FaTimes, FaTrash } from "react-icons/fa";
import Swal from "sweetalert2";
import { useParams } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";

const CreateEntities = () => {
  const { id } = useParams();
  const [entityName, setEntityName] = useState("");
  const [entities, setEntities] = useState([{ value: "", synonyms: [""] }]);
  const synonymInputRefs = useRef([]);
  const [username, setUsername] = useState("");

  useEffect(() => {
    const fetchEntity = async () => {
      if (id) {
        try {
          const response = await axios.get(
            `http://localhost:5002/api/entity-types/dialogflow/${id}`
          );
          if (!response.data._id) {
            console.error("Error: Entity ID is missing from API response.");
            return;
          }
          setEntityName(response.data.displayName);
          setEntities(
            response.data.entities || [{ value: "", synonyms: [""] }]
          );
        } catch (error) {
          console.error("Error fetching entity:", error);
          Swal.fire({
            icon: "error",
            title: "มีข้อผิดพลาดในการโหลดข้อมูล",
            text: "ไม่สามารถโหลดข้อมูลกลุ่มคีย์เวิร์ดได้",
            confirmButtonText: "ตกลง",
            confirmButtonColor: "#2438A7",
          });
        }
      }
    };
    fetchEntity();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!entityName.trim() || entities.some((entity) => !entity.value.trim())) {
      Swal.fire({
        icon: "warning",
        title: "กรุณากรอกข้อมูลให้ครบถ้วน",
        text: "ชื่อกลุ่มคีย์เวิร์ดและค่าต้องไม่ว่างเปล่า",
        confirmButtonText: "ตกลง",
        confirmButtonColor: "#2438A7",
      });

      return;
    }

    const formattedEntities = entities.map(({ value, synonyms }) => ({
      value: value.trim(),
      synonyms: synonyms.map((syn) => syn.trim()).filter((syn) => syn !== ""),
    }));
    const entityData = {
      id: uuidv4(),
      displayName: entityName.trim(),
      kind: "KIND_MAP",
      entities: formattedEntities.map((entity) => ({
        value: entity.value.trim(),
        synonyms: Array.isArray(entity.synonyms)
          ? entity.synonyms
          : [entity.synonyms],
      })),
      username: username,
    };

    try {
      await axios.post(
        "http://localhost:5002/api/entity-types/dialogflow",
        entityData
      );

      Swal.fire({
        icon: "success",
        title: "บันทึกข้อมูลสำเร็จ",
        confirmButtonText: "ตกลง",
        confirmButtonColor: "#2438A7",
      });

      setEntityName("");
      setEntities([{ value: "", synonyms: [""] }]);
    } catch (error) {
      console.error("Error saving entity:", error);
      Swal.fire({
        icon: "error",
        title: "มีข้อผิดพลาด",
        text: "ลองใหม่อีกครั้ง",
        confirmButtonText: "ตกลง",
        confirmButtonColor: "#2438A7",
      });
    }
  };

  const handleValueChange = (index, value) => {
    const updatedEntities = [...entities];
    updatedEntities[index].value = value;
    setEntities(updatedEntities);
  };

  const handleSynonymChange = (valueIndex, synonymIndex, synonym) => {
    const updatedEntities = [...entities];
    updatedEntities[valueIndex].synonyms[synonymIndex] = synonym;
    setEntities(updatedEntities);
  };

  const addEntity = () =>
    setEntities([...entities, { value: "", synonyms: [""] }]);

  const removeEntity = (index) => {
    const updatedEntities = entities.filter((_, i) => i !== index);
    setEntities(updatedEntities);
  };

  const addSynonym = (index) => {
    setEntities((prevEntities) => {
      const updatedEntities = [...prevEntities];
      updatedEntities[index].synonyms = [
        ...updatedEntities[index].synonyms,
        "",
      ];
      return updatedEntities;
    });
  };

  const removeSynonym = (valueIndex, synonymIndex) => {
    const updatedEntities = [...entities];
    updatedEntities[valueIndex].synonyms.splice(synonymIndex, 1);
    setEntities(updatedEntities);
  };

  const handleValueKeyDown = (index, event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      addSynonym(index);
    }
  };

  const handleDeleteEntity = async (entityId) => {
    Swal.fire({
      title: "คุณแน่ใจหรือไม่?",
      text: "การลบนี้ไม่สามารถย้อนกลับได้!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "ใช่, ลบเลย!",
      cancelButtonText: "ยกเลิก",
      confirmButtonColor: "#2438A7",
      cancelButtonColor: "#d5dbdb",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await axios.delete(
            `http://localhost:5002/api/entity-types/dialogflow/${entityId}`
          );
          Swal.fire({
            icon: "success",
            title: "ลบสำเร็จ!",
            text: "Entity ถูกลบเรียบร้อยแล้ว",
            confirmButtonText: "ตกลง",
            confirmButtonColor: "#2438A7",
          }).then(() => {
            window.location.reload();
          });

          setEntities((prevEntities) =>
            prevEntities.filter((entity) => entity._id !== entityId)
          );
        } catch (error) {
          console.error(
            "Error deleting entity:",
            error.response?.data || error.message
          );
          Swal.fire({
            icon: "error",
            title: "มีข้อผิดพลาด",
            text: "ไม่สามารถลบ Entity ได้ กรุณาลองใหม่",
            confirmButtonText: "ตกลง",
            confirmButtonColor: "#2438A7",
          });
        }
      }
    });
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
    <form onSubmit={handleSubmit} className="h-screen w-screen mx-10">
      <div className="flex justify-center content-center mt-2">
        <input
          className="w-full  mt-5 font-light text-[1.8rem] border-b-2 border-gray-300 hover:border-gray-400 focus:outline-none focus:border-gray-500 transition-colors duration-300"
          type="text"
          value={entityName}
          onChange={(e) => setEntityName(e.target.value)}
          required
          placeholder="ชื่อกลุ่มคีย์เวิร์ด"
        />
      </div>

      <div className="flex justify-center content-center border rounded-lg shadow-md p-5 mt-7 w-full">
        <div className="w-full max-h-[700px] overflow-y-auto">
          <label className="text-[#2438A7] font-bold text-lg mb-[2em]">
            ค่าที่ต้องการ
          </label>
          <div className="flex flex-wrap items-start ">
            {entities.map((entityObj, entityIndex) => (
              <div
                key={entityIndex}
                className="flex flex-col border p-3 rounded-md m-2 w-72"
              >
                <div className="flex justify-end">
                  <FaTrash
                    className="text-gray-500 ml-2 mt-1 mb-2 cursor-pointer hover:text-red-500 transition-colors duration-300"
                    onClick={() => removeEntity(entityIndex)}
                  />
                </div>
                <input
                  type="text"
                  value={entityObj.value}
                  onChange={(e) =>
                    handleValueChange(entityIndex, e.target.value)
                  }
                  onKeyDown={(e) => handleValueKeyDown(entityIndex, e)}
                  placeholder="ชื่อค่า"
                  className="mb-2 py-2 border-b border-gray-300 focus:outline-none hover:border-b hover:border-gray-500 focus:border-gray-500 focus:bg-gray-100 transition-colors duration-300"
                  required
                />
                {entityObj.synonyms.map((synonym, synonymIndex) => (
                  <div key={synonymIndex} className="flex items-center">
                    <input
                      ref={(el) => {
                        if (!synonymInputRefs.current[entityIndex]) {
                          synonymInputRefs.current[entityIndex] = [];
                        }
                        synonymInputRefs.current[entityIndex][synonymIndex] =
                          el;
                      }}
                      type="text"
                      value={synonym}
                      onChange={(e) =>
                        handleSynonymChange(
                          entityIndex,
                          synonymIndex,
                          e.target.value
                        )
                      }
                      onKeyDown={(e) =>
                        handleSynonymKeyDown(entityIndex, synonymIndex, e)
                      }
                      className="bg-transparent  focus:outline-none w-full py-2 hover:bg-gray-100 focus:bg-gray-100 transition-colors duration-300"
                      placeholder="คีย์เวิร์ด"
                      required
                    />
                    <FaTimes
                      className="text-gray-500 ml-2 cursor-pointer hover:text-red-500 transition-colors duration-300"
                      onClick={() => removeSynonym(entityIndex, synonymIndex)}
                    />
                  </div>
                ))}
                <div
                  className="flex items-center justify-center cursor-pointer bg-white border border-dashed border-gray-300 rounded-lg py-3 px-3 m-1 text-gray-500 hover:text-white hover:border-[#2438A7] hover:bg-[#2438A7] transition-colors duration-300"
                  onClick={() => addSynonym(entityIndex)}
                >
                  <FaPlus className="mr-2" />
                  <span>เพิ่มคีย์เวิร์ด</span>
                </div>
              </div>
            ))}
            <div
              className="flex items-center cursor-pointer bg-white border border-dashed border-gray-300 rounded-full py-2 px-5 m-1 text-gray-500 hover:text-white hover:border-[#2438A7] hover:bg-[#2438A7] transition-colors duration-300"
              onClick={addEntity}
            >
              <FaPlus className="mr-2" />
              <span>เพิ่มค่า</span>
            </div>
          </div>
          <div className="flex justify-end mt-6">
            <button
              type="submit"
              className="text-2xl  border bg-[#2438A7] text-white py-3 px-6 rounded-lg hover:bg-[#ffffff] hover:text-[#2438A7] hover:border hover:border-[#2438A7] transition-colors duration-300"
            >
              บันทึก
            </button>
          </div>
        </div>
      </div>
    </form>
  );
};

export default CreateEntities;
