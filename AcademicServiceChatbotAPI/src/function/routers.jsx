import { createBrowserRouter } from "react-router-dom";
import IntentList from "../components/IntentList";
import CreateIntentForm from "../components/CreateIntentForm";
import UpdateIntentForm from "../components/UpdateIntentForm";
import UpdateEntityWrapper from "../components/UpdateEntityWrapper";
import Layout from "../components/Layout";
import History from "../components/History";
import Entities from "../components/Entities";
import CreateEntities from "../components/CreateEntities";
import CategoryManagement from "../components/CategoryManagement";
import LoginForm from "../components/LoginForm";
import AddUsers from "../components/AddUsers";
import ResetPassword from "../components/ResetPassword";
import NotFound from "../components/NotFound";
import RegisterPage from "../components/RegisterPage";
import Dashboard from "../components/Dashboard";
import ChatBot from "../components/ChatBot";
import ManualPage from "../components/ManualPage";
import ChatBox from "../components/ChatBox";
import ForgotPassword from "../components/ForgotPassword";

const routers = (role, setRole) =>
  createBrowserRouter([
    {
      path: "/login",
      element: <LoginForm setRole={setRole} />,
    },
    {
      path: "/register",
      element: <RegisterPage />,
    },
    {
      path: "/reset-password",
      element: <ResetPassword />,
    },
    {
      path: "/chatbox",
      element: <ChatBox />,
    },
    {
      path: "/reset-password/:token",
      element: <ResetPassword />,
    },
    {
      path: "/forgot-password",
      element: <ForgotPassword />,
    },

    {
      path: "/",
      element: <Layout role={role} setRole={setRole} />,
      children: [
        { path: "Intents", element: <IntentList /> },
        { path: "Entities", element: <Entities /> },
        { path: "CreateIntents", element: <CreateIntentForm /> },
        { path: "UpdateIntents/:id", element: <UpdateIntentForm /> },
        { path: "CreateEntities", element: <CreateEntities /> },
        { path: "UpdateEntityForm/:id", element: <UpdateEntityWrapper /> },
        { path: "CategoryManagement", element: <CategoryManagement /> },
        { path: "ChatBot", element: <ChatBot /> },
        { path: "ManualPage", element: <ManualPage /> },

        ...(role === "admin"
          ? [
              { path: "AddUsers", element: <AddUsers /> },
              { path: "Dashboard", element: <Dashboard /> },
              { path: "History", element: <History /> },
            ]
          : []),
        { path: "*", element: <NotFound /> },
      ],
    },
  ]);

export default routers;
