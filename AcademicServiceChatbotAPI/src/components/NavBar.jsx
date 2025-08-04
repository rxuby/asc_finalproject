import { NavLink } from "react-router-dom";
import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import { TbMessage2Cog, TbMessageChatbot, TbHistory } from "react-icons/tb";
import { LuWholeWord, LuLogOut } from "react-icons/lu";
import { MdOutlineDashboardCustomize } from "react-icons/md";
import { FaRegUser } from "react-icons/fa6";
import logo from "../assets/navlogo.png";
import { MdOutlineLiveHelp } from "react-icons/md";

const NavBar = ({ role, setRole }) => {
  const navigate = useNavigate();

  const username = localStorage.getItem("username") || "Guest User";
  const userRole = role || "Unknown Role";

  const handleLogout = () => {
    if (window.confirm("คุณต้องการออกจากระบบใช่หรือไม่?")) {
      localStorage.clear();
      setRole("");
      navigate("/login");
    }
  };

  const renderNavLink = (path, icon, label) => (
    <NavLink
      to={path}
      className={({ isActive }) =>
        isActive
          ? "bg-white text-[#2438A7] no-underline rounded-l-2xl ml-6 px-4 py-4"
          : "hover:bg-[#ffffffc8] hover:text-[#2438A7] no-underline rounded-l-2xl ml-6 px-4 py-4 transition-colors duration-200"
      }
    >
      <li className="flex items-center gap-3 text-left pl-2">
        {icon}
        <p>{label}</p>
      </li>
    </NavLink>
  );

  return (
    <div>
      <nav className="bg-[#2438A7] text-white w-[250px] flex flex-col justify-between h-screen">
        <ul className="flex flex-col gap-3 list-none m-0 p-0">
          <li className="flex justify-center mt-8 mb-5 items-center font-bold text-2xl  ">
            <img className="flex items-center " width={70} src={logo} alt="#" />
            <div className="">
              <p className="font-medium text-[16px] leading-tight mt-1">
                AS CHATBOT
              </p>
              <p className="font-light text-[12px] leading-tight">
                ACADEMIC SERVICE CHATBOT
              </p>
            </div>
          </li>
          {role === "admin" &&
            renderNavLink(
              "Dashboard",
              <MdOutlineDashboardCustomize size={22} />,
              "Dashboard"
            )}
          {role === "admin" &&
            renderNavLink("History", <TbHistory size={22} />, "ประวัติ")}
          {renderNavLink(
            "Intents",
            <TbMessage2Cog size={22} />,
            "ข้อความแชทบอท"
          )}
          {renderNavLink("Entities", <LuWholeWord size={22} />, "คีย์เวิร์ด")}
          {renderNavLink(
            "ChatBot",
            <TbMessageChatbot size={22} />,
            "ทดสอบแชทบอท"
          )}
          {renderNavLink(
            "ManualPage",
            <MdOutlineLiveHelp size={22} />,
            "คู่มือการใช้งาน"
          )}
        </ul>
        <div className="flex justify-between gap-3 mt-auto mb-2 ml-3">
          <div className="flex items-center gap-3">
            <div className="border rounded-md p-2 bg-[#ffffff98]">
              <FaRegUser size={17} />
            </div>
            <div>
              <p className="text-sm">{username}</p>
              <p className="text-xs">{userRole}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-white rounded-l-full px-4 py-4 text-xs"
          >
            <LuLogOut size={20} />
          </button>
        </div>
      </nav>
    </div>
  );
};

NavBar.propTypes = {
  role: PropTypes.string.isRequired,
  setRole: PropTypes.func.isRequired,
};

export default NavBar;
