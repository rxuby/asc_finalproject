import { MdOutlineLiveHelp } from "react-icons/md";
import logo14 from "../assets/logo14.png";
import navlogo from "../assets/navlogo.png";
import { NavLink } from "react-router-dom";

function LandingPage() {
  return (
    <div className="w-full h-screen  bg-gradient-to-r from-[#2438A7] via-[#2438A7] to-sky-600 ">
      <div>
        <nav className="flex items-center justify-between p-4 ">
          {/* Logo */}
          <div className="text-2xl font-bold text-white">
            <NavLink to="/">
              <img className="" width={50} src={navlogo} alt="#" />
            </NavLink>
          </div>

          <NavLink
            to="Guide"
            className="flex items-center  text-white px-4 py-2 border  rounded-lg transition-color hover:bg-[#9399bb4b] duration-300"
          >
            <MdOutlineLiveHelp className="mr-2 text-lg" />
            คู่มือการใช้งาน
          </NavLink>
        </nav>

        <div className="flex  mt-40 justify-center items-center text-center  font-bold text-2xl ">
          <img className="" width={700} src={logo14} alt="#" />
        </div>
        <div className="flex justify-center items-center mt-3">
          <div className="flex justify-center items-center gap-5">
            <NavLink
              to="Login"
              className="text-xl font-normal border bg-[#2438A7] text-white py-3 px-10 rounded-lg  transition-color hover:bg-[#9399bb4b] duration-300"
            >
              เข้าสู่ระบบ
            </NavLink>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LandingPage;
