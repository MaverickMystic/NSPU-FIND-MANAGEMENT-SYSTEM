import {
  createHashRouter,
  RouterProvider,
} from "react-router-dom";

// Layouts & Components
import Main from "./layout/main";
import Inbox from "./pages/Inbox";
import OutBox from "./pages/Outbox";
import Tags from "./pages/Tags";
import Department from "./pages/Department";
import Login from "./pages/Login";
import SignUp from "./pages/SignUp";
import ForgotPw from "./pages/ForgotPw";
import Setting from "./settings/Setting";
import HiddenFile from "./pages/HiddenFile";
import Profile from "./settings/ChgPw";
import ManageCat from "./settings/ManageCat";
import ManageDepartment from "./settings/ManageDepartment";
import ManageUser from "./settings/ManageUser";
import ProtectRoute from "./utils/ProtectRoute";
import Detail from "./pages/detail";
import School from "./pages/School";
import ResetPassword from "./pages/ResetPassword";
import Dashboard from "./pages/Dashboard/Dashboard";
import Dast from "./pages/Dashboard/Dast";
import Ministry from "./pages/Dashboard/Ministry";
import TUCU from "./pages/Dashboard/TUCU";
import General from "./pages/Dashboard/General";
import Local from "./pages/Dashboard/Local";
import DashboardLayout from "./pages/Dashboard/DashboardLayout";
import Roleredirect from "./components/Roleredirect";
import LocalForEach from "./pages/Dashboard/LocalForEach";
const router = createHashRouter([

  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/signup",
    element: <SignUp />,
  },
  {
    path: "/forgotPw",
    element: <ForgotPw />,
  },
  {
    path: "/resetPassword",
    element: <ResetPassword />,
  },
  {
    path: "/",
    element: (
      <ProtectRoute>
        <Main />
      </ProtectRoute>
    ),
    children: [
      {index:true,element:<Roleredirect/>},
      { path: "department", element: <Department /> },
      { path: "inbox", element: <Inbox /> },
      { path: "outbox", element: <OutBox /> },
      { path: "school", element: <School /> },
      { path: "tags", element: <Tags /> },
       { path: "detail/:id", element: <Detail /> },
       {
            path: "setting",
    children: [
      { index: true, element: <Profile /> },
      { path: "manageCategory", element: <ManageCat /> },
      { path: "manageDepartment", element: <ManageDepartment /> },
      { path: "manageUser", element: <ManageUser /> },
    ],
       },
      { path: "dashboard", element: <DashboardLayout />,children:[
        {index:true , element:<Dashboard/>},
        {path: "dast/:inout", element: <Dast /> },
        {path:"ministry/:inout", element:<Ministry/>},
        {path:"tucu/:inout",element:<TUCU/>},
        {path:"general/:inout",element:<General/>},
        {path: "local/:inout", element: <Local/>},
         { path: "local/:inout/foreach/:id", element: <LocalForEach /> },
      ]
    },
    
       
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
