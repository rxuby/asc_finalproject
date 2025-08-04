import { useState, useEffect } from "react";
import axios from "axios";
import PropTypes from "prop-types";
import Select from "react-select";
import Swal from "sweetalert2";
import { FaPlus, FaTrash } from "react-icons/fa";

const UpdateIntentForm = ({ intent, onClose }) => {
  const [entitytypes, setEntitytypes] = useState([]);
  const [entitytypesOptions, setEntitytypesOptions] = useState([]);
  const [formData, setFormData] = useState({
    displayName: "",
    trainingPhrases: [],
    responses: [],
  });
  const [username, setUsername] = useState("");

  useEffect(() => {
    if (intent) {
    }
  }, [intent]);

  useEffect(() => {
    if (intent) {
      const fetchDetails = async () => {
        try {
          const entityTypesResponse = await axios.get(
            "http://localhost:5002/api/entity-types/dialogflow"
          );
          const formattedEntitytypes = entityTypesResponse.data.map(
            (entity) => ({
              value: entity.id,
              label: entity.displayName,
            })
          );
          setEntitytypesOptions(formattedEntitytypes);

          const selectedEntitytypes = Array.isArray(intent.entitytypes)
            ? intent.entitytypes
                .map((entity) => {
                  const matchedEntity = formattedEntitytypes.find(
                    (e) => e.label === entity.synonyms[0]
                  );
                  return (
                    matchedEntity || {
                      value: entity.value,
                      label: entity.value,
                    }
                  );
                })
                .filter(Boolean)
            : [];
          setEntitytypes(selectedEntitytypes);

          const formattedTrainingPhrases = Array.isArray(intent.trainingPhrases)
            ? intent.trainingPhrases.map((phrase) => {
                if (typeof phrase === "string") {
                  return phrase;
                } else if (phrase.parts && Array.isArray(phrase.parts)) {
                  return phrase.parts.map((part) => part.text).join("");
                }
                return "";
              })
            : [];

          setFormData({
            displayName: intent.displayName || "",
            trainingPhrases: formattedTrainingPhrases,
            responses: intent.responses || [],
          });
        } catch (error) {
          console.error("Error fetching details:", error);
        }
      };

      fetchDetails();
    }
  }, [intent]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({ ...prevData, [name]: value }));
  };

  const handleTrainingPhraseChange = (index, value) => {
    const newTrainingPhrases = [...formData.trainingPhrases];
    newTrainingPhrases[index] = value;
    setFormData((prevData) => ({
      ...prevData,
      trainingPhrases: newTrainingPhrases,
    }));
  };

  const handleResponseChange = (index, value) => {
    const newResponses = [...formData.responses];
    newResponses[index] = value;
    setFormData((prevData) => ({ ...prevData, responses: newResponses }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formattedTrainingPhrases = formData.trainingPhrases.map((phrase) => ({
      type: "EXAMPLE",
      parts: [{ text: phrase }],
    }));
    const formattedEntitytypes = entitytypes.map((entity) => {
      const parameterName = entity.label.substring(0, 30); // ตัด label ไม่เกิน 30 ตัวอักษร
      const cleanedParameterName = parameterName.startsWith("@")
        ? parameterName
        : `@${parameterName}`;

      return {
        value: cleanedParameterName.replace("$", ""), // ลบสัญลักษณ์ $ ถ้ามี
        synonyms: entity.label ? [entity.label] : [],
      };
    });

    const updatedIntent = {
      displayName: formData.displayName,
      entitytypes: formattedEntitytypes,
      trainingPhrases: formattedTrainingPhrases,
      responses: formData.responses,
      username: username,
    };

    try {
      const response = await axios.put(
        `http://localhost:5002/api/intents/${intent._id}`,
        updatedIntent
      );
      console.log("API Response:", response.data);
      Swal.fire({
        icon: "success",
        title: "อัปเดตข้อมูลสำเร็จ",
      }).then(() => {
        window.location.reload();
      });
      onClose();
    } catch (error) {
      console.error("Error updating intent:", error);
      Swal.fire({
        icon: "error",
        title: "มีข้อผิดพลาด",
        text: "ลองใหม่อีกครั้ง",
      });
    }
  };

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
    <form
      onSubmit={handleSubmit}
      className="w-[1000px] h-[90vh] p-5 flex flex-col justify-between overflow-hidden"
    >
      <h2 className="text-2xl font-semibold mb-4 text-center text-[#2438A7]">
        แก้ไขคำถาม
      </h2>
      <div className="flex flex-col overflow-y-auto h-full space-y-4 p-2">
        <div>
          <label className="text-[#2438A7] font-bold text-lg">ชื่อหัวข้อ</label>
          <input
            type="text"
            name="displayName"
            value={formData.displayName}
            onChange={handleChange}
            required
            className="border border-[#d1d5db] rounded-[0.5rem] px-3 py-3 w-full mt-1 focus:outline-none"
            placeholder="กรอกชื่อหัวข้อ"
          />
        </div>
        <div>
          <h3 className="font-bold text-lg text-[#2438A7]">คำถามผู้ใช้</h3>
          {formData.trainingPhrases.map((phrase, index) => (
            <div key={index} className="flex items-center mb-2">
              <input
                type="text"
                value={phrase}
                onChange={(e) =>
                  handleTrainingPhraseChange(index, e.target.value)
                }
                className="border rounded px-3 py-2 w-full"
                placeholder="กรอกคำถามผู้ใช้งาน"
              />
              <button
                type="button"
                onClick={() => {
                  const newPhrases = formData.trainingPhrases.filter(
                    (_, i) => i !== index
                  );
                  setFormData((prevData) => ({
                    ...prevData,
                    trainingPhrases: newPhrases,
                  }));
                }}
                className="ml-2 text-red-500 hover:text-red-700"
              >
                <FaTrash />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              setFormData((prevData) => ({
                ...prevData,
                trainingPhrases: [...prevData.trainingPhrases, ""],
              }))
            }
            className="mt-2 flex items-center gap-2 text-white bg-[#2438A7] px-4 py-2 rounded"
          >
            เพิ่มคำถามผู้ใช้ <FaPlus />
          </button>
        </div>
        <div>
          <label className="text-[#2438A7] font-bold text-lg">คีย์เวิร์ด</label>
          <Select
            options={entitytypesOptions}
            isMulti
            value={entitytypes}
            // onChange={setEntitytypes}
            onChange={(selected) => setEntitytypes(selected || [])}
            placeholder="เลือกคีย์เวิร์ด"
            className="mt-1"
          />
        </div>
        <div>
          <h3 className="font-bold text-lg text-[#2438A7]">คำตอบของแชทบอท</h3>
          {formData.responses.map((response, index) => (
            <div key={index} className="flex items-center mb-2">
              <input
                type="text"
                value={response}
                onChange={(e) => handleResponseChange(index, e.target.value)}
                className="border rounded px-3 py-2 w-full"
                placeholder="กรอกคำตอบแชทบอท"
              />
              <button
                type="button"
                onClick={() => {
                  const newResponses = formData.responses.filter(
                    (_, i) => i !== index
                  );
                  setFormData((prevData) => ({
                    ...prevData,
                    responses: newResponses,
                  }));
                }}
                className="ml-2 text-red-500 hover:text-red-700"
              >
                <FaTrash />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              setFormData((prevData) => ({
                ...prevData,
                responses: [...prevData.responses, ""],
              }))
            }
            className="mt-2 flex items-center gap-2 text-white bg-[#2438A7] px-4 py-2 rounded"
          >
            เพิ่มคำตอบของแชทบอท <FaPlus />
          </button>
        </div>
      </div>
      <div className="flex justify-end mt-4">
        <button
          type="submit"
          className="text-white bg-[#2438A7] px-6 py-3 rounded"
        >
          บันทึก
        </button>
      </div>
    </form>
  );
};

UpdateIntentForm.propTypes = {
  intent: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    displayName: PropTypes.string.isRequired,
    trainingPhrases: PropTypes.arrayOf(PropTypes.string),
    responses: PropTypes.arrayOf(PropTypes.string),
    entitytypes: PropTypes.arrayOf(PropTypes.string),
  }),
  onClose: PropTypes.func.isRequired,
};

export default UpdateIntentForm;
