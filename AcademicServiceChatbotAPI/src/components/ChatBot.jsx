import { useState, useEffect, useRef, useCallback } from "react";
import axios from "axios";
import { PiPaperPlaneTiltBold } from "react-icons/pi";
import { LuCopyPlus } from "react-icons/lu";
import "react-toastify/dist/ReactToastify.css";
import { toast, ToastContainer } from "react-toastify";
import { Link } from "react-router-dom";
import { Button, Modal } from "antd";
import { HiOutlineChatAlt2 } from "react-icons/hi";

function ChatBot() {
  const [message, setMessage] = useState("");
  const [chatLog, setChatLog] = useState([]);
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  const sendMessage = useCallback(async () => {
    if (!message.trim()) return;

    setChatLog((prevLog) => [...prevLog, { type: "user", text: message }]);
    setMessage("");
    setLoading(false);

    try {
      const response = await axios.post(
        "http://localhost:5002/api/dialogflow",
        {
          sessionId: "12345",
          query: message,
        }
      );

      const botResponse = response.data.fulfillmentText;
      setChatLog((prevLog) => [...prevLog, { type: "bot", text: botResponse }]);
    } catch (error) {
      console.error("Error sending message: ", error);
    } finally {
      setLoading(false);
    }
  }, [message]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatLog]);

  const copyToClipboard = (text) => {
    if (navigator.clipboard) {
      navigator.clipboard
        .writeText(text)
        .then(() => {
          toast.success("คัดลอกแล้ว", {
            autoClose: 2000,
          });
        })
        .catch(() => {
          toast.error("คัดลอกไม่สำเร็จ");
        });
    } else {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);

      toast.success("คัดลอกแล้ว", {
        autoClose: 2000,
      });
    }
  };

  const [isModalOpen, setIsModalOpen] = useState(false);
  const showModal = () => {
    setIsModalOpen(true);
  };
  const handleOk = () => {
    setIsModalOpen(false);
  };
  const handleCancel = () => {
    setIsModalOpen(false);
  };

  const [isBoxOpen, setIsBoxOpen] = useState(false);
  const showBox = () => {
    setIsBoxOpen(true);
  };
  const handleBoxOk = () => {
    setIsBoxOpen(false);
  };
  const handleBoxCancel = () => {
    setIsBoxOpen(false);
  };

  const chatbotScript = `
  <script src="http://localhost:3000/chatbot-script.js" image-url=""></script>`;

  const chatbotCutomScript = `
  <iframe
  src="http://localhost:3000/chatbox"
  width="600"
  height="430">
  </iframe> `;

  return (
    <div className="w-full">
      <div className="flex items-center w-full min-h-screen gap-20">
        <div className="flex items-center ml-[10%] w-[80%]">
          <div className="flex flex-col justify-center w-full border border-gray-300 rounded-xl shadow-md overflow-hidden">
            <div className="w-full h-16 rounded-t-xl bg-[#2438A7] flex items-center justify-start pl-5">
              <h1 className="text-white text-xl">ทดสอบการตอบกลับ</h1>
            </div>
            <div className="p-4 h-96 overflow-y-auto mb-4 mt-3 ">
              {chatLog.map((log, index) => (
                <div
                  key={index}
                  className={`mb-2 ${log.type === "bot" ? "text-left" : "text-right"
                    }`}
                >
                  <span
                    className={`inline-block px-3 py-3 rounded-lg ${log.type === "bot"
                        ? "bg-gray-200 text-black max-w-xl break-words"
                        : "bg-[#2438A7] text-white max-w-xl break-words"
                      }`}
                  >
                    {log.text}
                  </span>
                </div>
              ))}
              {loading && (
                <div className="text-center text-gray-500">Loading...</div>
              )}
              <div ref={chatEndRef} />
            </div>
            <div className="flex ml-4 mb-4">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") sendMessage();
                }}
                placeholder="พิมพ์ข้อความของคุณ..."
                className="flex-grow border border-gray-300 rounded-lg px-3 py-2 mr-2 focus:outline-none"
              />
              <button
                onClick={sendMessage}
                className="bg-[#2438A7] text-white mr-5 px-4 py-3 rounded-lg hover:bg-blue-600 transition-colors duration-300 flex items-center"
              >
                <PiPaperPlaneTiltBold className="mr-2" />
                ส่ง
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col w-[70%] mr-16">
          <div className="mb-5">
            <h1 className="text-left text-3xl font-medium text-[#2438A7]">
              ติดตั้งแชทบอท
            </h1>
            <p className="text-gray-600">
              *เลือกสคริปต์ด้านล่างเพื่อนำแชทบอทไปใช้งานบนเว็บไซต์ของคุณ
            </p>
          </div>

          <div className="flex space-x-3">
            <Button
              id="chatbot-widget"
              className="flex justify-center items-center cursor-pointer h-20 w-[200px] border text-lg bg-[#2438A7] text-white rounded-xl shadow-md hover:bg-white hover:text-[#2438A7] hover:border hover:border-[#2438A7] transition-colors duration-300 "
              onClick={showModal}
            >
              <HiOutlineChatAlt2 size={30} /> Chatbot Widget
            </Button>
            <Modal
              style={{ top: 100 }}
              title={
                <div className="mt-2 text-2xl text-[#2438A7]">
                  Chatbot Widget
                </div>
              }
              open={isModalOpen}
              onOk={handleOk}
              onCancel={handleCancel}
              width={900}
              height={400}
              footer={null}
            >
              <div className="px-4">
                <div>
                  <p>
                    Chatbot Widget
                    เป็นรูปแบบแชทที่ใช้ในการพูดคุยกับบอทได้บนเว็บไซต์ของคุณศึกษาวิธีการใช้งานเพิ่มเติมได้ที่นี่{" "}
                    <Link to="/ManualPage#chatbot-widget-guide">
                      <button
                        id="mn-cwid"
                        className="border border-dashed  rounded-lg bg-white border-[#2438A7]  py-1 px-2 m-1 text-[#2438A7] transition-colors duration-300"
                      >
                        วิธีการใช้งาน Chatbot Widget
                      </button>
                    </Link>
                  </p>
                </div>

                <p className="mb-2">
                  คัดลอกสคริปต์ด้านล่างเพื่อนำแชทบอทไปใช้งานบนเว็บไซต์ของคุณ
                </p>

                <div>
                  <div className="border p-4 rounded-xl mb-2">
                    <pre>
                      <code>{chatbotScript}</code>
                    </pre>

                    <div className="flex justify-end">
                      <div
                        className="flex justify-center items-center cursor-pointer py-2 px-3 border text-base bg-[#2438A7] text-white rounded-xl shadow-md hover:bg-[#ffffff] hover:text-[#2438A7] hover:border hover:border-[#2438A7] transition-colors duration-300"
                        id="cwcopy-button"
                        onClick={() => copyToClipboard(chatbotScript)}
                      >
                        <p className="flex items-center gap-2">
                          <LuCopyPlus size={25} />
                          คัดลอก
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Modal>

            <Button
              id="web-chatbot"
              className="flex justify-center items-center cursor-pointer h-20 w-[200px] border text-lg bg-[#2438A7] text-white rounded-xl shadow-md hover:bg-[#ffffff] hover:text-[#2438A7] hover:border hover:border-[#2438A7] transition-colors duration-300"
              onClick={showBox}
            >
              <HiOutlineChatAlt2 size={30} /> Web Chatbot
            </Button>
            <Modal
              style={{ top: 100 }}
              title={
                <div className="mt-2 text-2xl text-[#2438A7]">Web Chatbot</div>
              }
              open={isBoxOpen}
              onOk={handleBoxOk}
              onCancel={handleBoxCancel}
              width={900}
              height={400}
              footer={null}
            >
              <div className="px-4">
                <div>
                  <p>
                    Web Chatbot
                    เป็นกล่องแชทที่ใช้ในการพูดคุยกับบอทได้บนเว็บไซต์ของคุณศึกษาวิธีการใช้งานเพิ่มเติมได้ที่นี่
                    <Link to="/ManualPage#web-chatbot-guide">
                      <button
                        id="mn-webcht"
                        className="border border-dashed  rounded-lg bg-white border-[#2438A7]  py-1 px-2 m-1 text-[#2438A7] transition-colors duration-300"
                      >
                        วิธีการใช้งาน Web Chatbot
                      </button>
                    </Link>
                  </p>
                </div>

                <p className="mb-2">
                  คัดลอกสคริปต์ด้านล่างเพื่อนำแชทบอทไปใช้งานบนเว็บไซต์ของคุณ
                </p>

                <div>
                  <div className="border p-4 rounded-xl mb-2">
                    <pre>
                      <code>{chatbotCutomScript}</code>
                    </pre>

                    <div className="flex justify-end">
                      <div
                        className="flex justify-center items-center cursor-pointer py-2 px-3 border text-base bg-[#2438A7] text-white rounded-xl shadow-md hover:bg-[#ffffff] hover:text-[#2438A7] hover:border hover:border-[#2438A7] transition-colors duration-300"
                        id="wccopy-button"
                        onClick={() => copyToClipboard(chatbotCutomScript)}
                      >
                        <p className="flex items-center gap-2">
                          <LuCopyPlus size={25} />
                          คัดลอก
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Modal>
          </div>
        </div>
      </div>
      <ToastContainer />
    </div>
  );
}

export default ChatBot;
