import { useState, useEffect } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { FaPlus, FaTimes, FaTrash } from "react-icons/fa";

const UpdateEntityForm = ({ entity, onClose }) => {
  const [entityName, setEntityName] = useState("");
  const [entities, setEntities] = useState([{ value: "", synonyms: [""] }]);
  const [username, setUsername] = useState("");
  useEffect(() => {
    if (entity) {
      if (!entity.id) {
        console.error("Error: Entity ID is undefined inside UpdateEntityForm.");
        return;
      }
      setEntityName(entity.displayName || "");
      setEntities(entity.entities || [{ value: "", synonyms: [""] }]);
    }
  }, [entity]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!entity.id) {
      console.error("Error: Entity ID is missing in UpdateEntityForm.");
      Swal.fire({
        icon: "error",
        title: "มีข้อผิดพลาด",
        text: "ไม่พบ ID ของ Entity",
        confirmButtonText: "ตกลง",
        confirmButtonColor: "#2438A7",
      });
      return;
    }

    const entityData = {
      name: `projects/as-chatbot-mucl/agent/entityTypes/${entity.id}`,
      displayName: entityName.trim(),
      kind: "KIND_MAP",
      entities: entities.map((ent) => ({
        value: ent.value.trim(),
        synonyms: ent.synonyms.map((syn) => syn.trim()).filter(Boolean),
      })),
      username: username,
    };

    try {
      await axios.put(
        `http://localhost:5002/api/entity-types/dialogflow/${entity.id}`,
        entityData
      );

      Swal.fire({
        icon: "success",
        title: "อัปเดตข้อมูลสำเร็จ",
        confirmButtonText: "ตกลง",
        confirmButtonColor: "#2438A7",
      }).then(() => {
        window.location.reload();
      });

      onClose();
    } catch (error) {
      console.error(
        "Error updating entity: ",
        error.response?.data || error.message
      );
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

  const addEntity = () => {
    setEntities([...entities, { value: "", synonyms: [""] }]);
  };

  const removeEntity = (index) => {
    const updatedEntities = [...entities];
    updatedEntities.splice(index, 1);
    setEntities(updatedEntities);
  };

  const addSynonym = (index) => {
    const updatedEntities = [...entities];
    updatedEntities[index].synonyms.push("");
    setEntities(updatedEntities);
  };

  const removeSynonym = (valueIndex, synonymIndex) => {
    const updatedEntities = [...entities];
    updatedEntities[valueIndex].synonyms.splice(synonymIndex, 1);
    setEntities(updatedEntities);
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
    <form
      onSubmit={handleSubmit}
      className="w-[1000px] mx-auto overflow-y-auto h-[80vh]"
    >
      <div className="flex justify-center">
        <input
          className="w-full mx-6 mt-5 font-light text-[1.8rem] border-b-2 border-gray-300 hover:border-gray-400 focus:outline-none focus:border-gray-500 transition-colors duration-300"
          type="text"
          value={entityName}
          onChange={(e) => setEntityName(e.target.value)}
          required
          placeholder="ชื่อกลุ่มคีย์เวิร์ด"
        />
      </div>

      <div className="flex justify-center  m-5 p-5 overflow-auto h-[400px]">
        <div className="w-full">
          <label className="text-[#2438A7] font-bold text-lg">
            ค่าที่ต้องการ
          </label>
          <div className="flex flex-wrap items-start">
            {entities.map((entityObj, entityIndex) => (
              <div
                key={entityIndex}
                className="flex flex-col border p-3 rounded-md m-2"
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
                  placeholder="ชื่อค่า"
                  className="mb-2 py-2 border-b border-gray-300 focus:outline-none hover:border-b hover:border-gray-500 focus:border-gray-500 focus:bg-gray-100 transition-colors duration-300"
                  required
                />
                {entityObj.synonyms.map((synonym, synonymIndex) => (
                  <div key={synonymIndex} className="flex items-center">
                    <input
                      type="text"
                      value={synonym}
                      onChange={(e) =>
                        handleSynonymChange(
                          entityIndex,
                          synonymIndex,
                          e.target.value
                        )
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
        </div>
      </div>
      <div className="flex justify-end mt-6">
        <button
          type="submit"
          className="text-xl font-light border bg-[#2438A7] text-white py-2 px-7 rounded-lg hover:bg-[#ffffff] hover:text-[#2438A7] hover:border hover:border-[#2438A7] transition-colors duration-300"
        >
          อัปเดต
        </button>
      </div>
    </form>
  );
};

export default UpdateEntityForm;
