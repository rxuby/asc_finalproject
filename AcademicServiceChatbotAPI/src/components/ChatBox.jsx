import { useState, useEffect, useRef, useCallback } from "react";
import axios from "axios";
import { PiPaperPlaneTiltBold } from "react-icons/pi";

function ChatBox() {
  const [message, setMessage] = useState("");
  const [chatLog, setChatLog] = useState([]);
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  const suggestedQuestions = [
    "กำหนดการลงทะเบียน",
    "ยื่นคำร้องได้ที่ไหน",
    "เกรดออกเมื่อไหร่",
  ];

  const sendMessage = useCallback(
    async (msg) => {
      const text = msg || message;
      if (!text.trim()) return;

      setChatLog((prevLog) => [...prevLog, { type: "user", text }]);
      setMessage("");
      setLoading(true);

      try {
        const response = await axios.post(
          `http://localhost:5002/api/dialogflow`,
          {
            sessionId: "12345",
            query: text,
          }
        );

        const botResponse = response.data.fulfillmentText;
        setChatLog((prevLog) => [
          ...prevLog,
          { type: "bot", text: botResponse },
        ]);
      } catch (error) {
        console.error("Error sending message: ", error);
      } finally {
        setLoading(false);
      }
    },
    [message]
  );

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatLog]);

  return (
    <div className="flex flex-col w-full h-full border border-gray-300 bg-white shadow-md absolute top-0 left-0">
      <div className="w-full h-16 bg-[#2438A7] flex items-center px-4 flex-shrink-0">
        <h1 className="text-white text-xl">Academic Service Chatbot</h1>
      </div>
      <div className="flex-grow p-4 overflow-y-auto scrollbar-thumb-gray-400 scrollbar-track-gray-200 scrollbar-thin">
        {chatLog.map((log, index) => (
          <div
            key={index}
            className={`mb-2 ${
              log.type === "bot" ? "text-left" : "text-right"
            }`}
          >
            <span
              className={`inline-block px-4 py-2 rounded-lg ${
                log.type === "bot"
                  ? "bg-gray-200 text-black max-w-64 break-words"
                  : "bg-[#2438A7] text-white max-w-64 break-words"
              }`}
            >
              {log.text}
            </span>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>
      {chatLog.length === 0 && (
        <div className="p-3">
          <p className="text-gray-600 mb-2">คำถามแนะนำ</p>
          <div className="flex gap-2 flex-wrap">
            {suggestedQuestions.map((q, index) => (
              <button
                key={index}
                className="bg-gray-200 px-3 py-2 rounded-full text-sm hover:bg-gray-300"
                onClick={() => sendMessage(q)}
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex p-3">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") sendMessage();
          }}
          placeholder="Type your message..."
          className="flex-grow border border-gray-300 rounded-full px-3 py-1 focus:outline-none"
        />
        <button
          onClick={() => sendMessage()}
          className="bg-[#2438A7] text-white p-3 ml-2 rounded-full hover:bg-blue-600 transition-colors duration-300 flex items-center"
        >
          <PiPaperPlaneTiltBold className="text-[22px]" />
        </button>
      </div>
    </div>
  );
}

export default ChatBox;
