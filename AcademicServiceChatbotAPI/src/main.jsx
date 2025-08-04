import React, { useState } from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import routers from "./function/routers";
import "./index.css";

const Main = () => {
  const [role, setRole] = useState(localStorage.getItem("role") || "");

  return (
    <React.StrictMode>
      <RouterProvider router={routers(role, setRole)} />
    </React.StrictMode>
  );
};

ReactDOM.createRoot(document.getElementById("root")).render(<Main />);
