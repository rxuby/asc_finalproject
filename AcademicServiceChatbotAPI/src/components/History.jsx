import axios from "axios";
import { useEffect, useState } from "react";

const History = () => {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const response = await axios.get("http://localhost:5002/api/history");
        setLogs(response.data);
      } catch (error) {
        console.error("Error fetching logs:", error);
      }
    };

    fetchLogs();
  }, []);

  return (
    <div className="w-screen h-screen">
      <h1 className="mx-6 mt-5 text-[1.8rem] font-bold text-[#2438A7]">
        ประวัติการทำรายการ
      </h1>
      <div className="flex justify-center content-center border rounded-lg shadow-md m-5 p-5 h-auto max-h-[750px] overflow-auto ">
        <table className="table-auto w-full">
          <thead>
            <tr className="text-[#2438A7] text-lg text-left">
              <th className="px-4 py-2">ชื่อผู้ทำรายการ</th>
              <th className="px-4 py-2">การดำเนินการ</th>
              <th className="px-4 py-2">วันที่</th>
              <th className="px-4 py-2">รายละเอียด</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log, index) => (
              <tr
                key={log._id}
                className={`text-left ${
                  index % 2 === 0 ? "bg-gray-100" : "bg-white"
                }`}
              >
                <td className="px-4 py-4">{log.username}</td>
                <td className="px-4 py-4">{log.action}</td>
                <td className="px-4 py-4">
                  {new Date(log.timestamp).toLocaleString()}
                </td>
                <td className="px-4 py-4">{log.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default History;
