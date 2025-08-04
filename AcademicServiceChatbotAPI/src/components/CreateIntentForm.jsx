import { useState, useEffect } from "react";
import axios from "axios";
import Select from "react-select";
import { FaPlus, FaTrash } from "react-icons/fa";
import Swal from "sweetalert2";

const CreateIntentForm = () => {
  const [displayName, setDisplayName] = useState("");
  const [entitytypes, setEntitytypes] = useState([]);
  const [trainingPhrases, setTrainingPhrases] = useState([""]);
  const [messageTexts, setMessageTexts] = useState([""]);
  const [entitytypesOptions, setEntitytypesOptions] = useState([]);
  const [username, setUsername] = useState("");

  useEffect(() => {
    const fetchEntities = async () => {
      try {
        const entityTypesRes = await axios.get(
          "http://localhost:5002/api/entity-types/dialogflow"
        );
        setEntitytypesOptions(
          entityTypesRes.data.map((entity) => ({
            value: entity.id,
            label: entity.displayName,
          }))
        );
      } catch (error) {
        console.error("Error fetching data: ", error);
      }
    };

    fetchEntities();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !displayName.trim() ||
      entitytypes.length === 0 ||
      trainingPhrases.some((phrase) => !phrase.trim()) ||
      messageTexts.some((msg) => !msg.trim())
    ) {
      Swal.fire({
        icon: "error",
        title: "บันทึกข้อมูลไม่สำเร็จ",
        text: "กรุณาตรวจสอบการกรอกข้อมูลอีกครั้ง",
        confirmButtonText: "ตกลง",
        confirmButtonColor: "#2438A7",
      });
      return;
    }

    const newIntent = {
      displayName,
      trainingPhrases: trainingPhrases.filter((phrase) => phrase.trim() !== ""),
      entitytypes: entitytypes.map((entity) => ({
        value: entity.label.startsWith("@") ? entity.label : `@${entity.label}`,
        synonyms: Array.isArray(entity.label) ? entity.label : [entity.label],
      })),
      responses: messageTexts.filter((msg) => msg.trim() !== ""),
      username: username,
    };
    try {
      await axios.post("http://localhost:5002/api/intents", newIntent);
      await axios.get("http://localhost:5002/api/sync-intents");

      Swal.fire({
        icon: "success",
        title: "บันทึกข้อมูลสำเร็จ",
        confirmButtonText: "ตกลง",
        confirmButtonColor: "#2438A7",
      }).then(() => {
        window.location.reload();
      });

      setDisplayName("");
      setEntitytypes([]);
      setTrainingPhrases([""]);
      setMessageTexts([""]);
    } catch (error) {
      console.error("Error creating intent: ", error);
      Swal.fire({
        icon: "error",
        title: "มีข้อผิดพลาด",
        text: "ลองใหม่อีกครั้ง",
        confirmButtonText: "ตกลง",
        confirmButtonColor: "#2438A7",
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
    <form onSubmit={handleSubmit} className="h-screen w-screen mx-10 ">
      <div className="flex justify-center content-center mt-5">
        <input
          className="w-full  mt-5 font-light text-[1.8rem] border-b-2 border-gray-300 hover:border-gray-400 focus:outline-none focus:border-gray-500 transition-colors duration-300"
          type="text"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          required
          placeholder="ชื่อหัวข้อ"
        />
      </div>

      <div className="flex justify-center content-center border rounded-lg shadow-md  p-5 mt-7 w-full ">
        <div className="flex-col w-full h-[520px] overflow-y-auto ">
          <div className="mt-4">
            <label className="text-[#2438A7] font-semibold text-xl">
              คำถามผู้ใช้
            </label>
            {trainingPhrases.map((phrase, index) => (
              <div
                key={index}
                className="flex items-center px-2 py-2 rounded-lg border border-gray-300 focus-within:border-gray-400 mt-2"
              >
                <input
                  type="text"
                  value={phrase}
                  onChange={(e) => {
                    const phrases = [...trainingPhrases];
                    phrases[index] = e.target.value;
                    setTrainingPhrases(phrases);
                  }}
                  placeholder="กรอกคำถามผู้ใช้งาน"
                  className="w-full bg-transparent focus:outline-none p-2"
                  required
                />
                <FaPlus
                  className="text-[#2438A7] hover:text-[#aab5f3] cursor-pointer ml-2 transition-colors duration-300"
                  onClick={() => setTrainingPhrases([...trainingPhrases, ""])}
                />
                {trainingPhrases.length > 1 && (
                  <FaTrash
                    className="text-gray-400 hover:text-red-600 cursor-pointer ml-2"
                    onClick={() =>
                      setTrainingPhrases(
                        trainingPhrases.filter((_, i) => i !== index)
                      )
                    }
                  />
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-col  space-y-2 w-full mt-2">
            <label className="text-[#2438A7] font-semibold text-xl">
              คีเวิร์ด
            </label>
            <Select
              options={entitytypesOptions}
              value={entitytypes}
              onChange={(selected) => setEntitytypes(selected || [])}
              isMulti
              placeholder="เลือกคีย์เวิร์ด"
              classNamePrefix="react-select"
              isClearable
              styles={{
                control: (base) => ({
                  ...base,
                  padding: "0.5rem",
                  paddingTop: "0.5rem",
                  paddingBottom: "0.5rem",
                  borderRadius: "0.5rem",
                  borderColor: "#d1d5db",
                  "&:hover": { borderColor: "#9ca3af" },
                  boxShadow: "none",
                }),
              }}
            />
          </div>

          <div className="mt-4">
            <label className="text-[#2438A7] font-semibold text-xl">
              คำตอบของแชทบอท
            </label>
            {messageTexts.map((text, index) => (
              <div
                key={index}
                className="flex items-center mt-2 px-2 py-2 border border-gray-300 rounded-lg focus-within:border-gray-400"
              >
                <input
                  type="text"
                  value={text}
                  onChange={(e) => {
                    const messages = [...messageTexts];
                    messages[index] = e.target.value;
                    setMessageTexts(messages);
                  }}
                  placeholder="กรอกคำตอบแชทบอท"
                  required
                  className="w-full bg-transparent focus:outline-none p-2"
                />
                <FaPlus
                  className="text-[#2438A7] hover:text-[#aab5f3] cursor-pointer ml-2 transition-colors duration-300"
                  onClick={() => setMessageTexts([...messageTexts, ""])}
                />
                {messageTexts.length > 1 && (
                  <FaTrash
                    className="text-gray-400 hover:text-red-600 cursor-pointer ml-2"
                    onClick={() =>
                      setMessageTexts(
                        messageTexts.filter((_, i) => i !== index)
                      )
                    }
                  />
                )}
              </div>
            ))}
          </div>

          <div className="flex justify-end items-end mt-32">
            <button
              type="submit"
              className="text-2xl border bg-[#2438A7] text-white py-3 px-6 rounded-lg hover:bg-[#ffffff] hover:text-[#2438A7] hover:border-[#2438A7] transition-colors duration-300"
            >
              บันทึก
            </button>
          </div>
        </div>
      </div>
    </form>
  );
};

export default CreateIntentForm;
