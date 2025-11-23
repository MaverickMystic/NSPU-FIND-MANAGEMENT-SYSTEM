import { useUser } from "../hooks/useUser";
import supabase from "../database/supabase_client";
import React, { useState } from "react";
import { useAllUser } from "../hooks/useAllUser";
import { useDepartment } from "../hooks/useDepartment";
import { AiOutlineUserDelete } from "react-icons/ai";
import supabaseAdmin from "../database/supabase_admin";
import CustomAlert from "../components/CustomAlert";
import { useTranslation } from "react-i18next";
import profileImg from "../images/user.png"; // Assuming a default user image exists at this path
import { useBox } from "../utils/FileContext";
import NewFileBox from "../components/NewFileBox";

const ManageUser = () => {
  const { t } = useTranslation();
  const [showAlert, setShowAlert] = useState(false);
  const [message, setMessage] = useState("");
  const {
    data: UserData,
    error: UserError,
    isLoading: UserLoading,
    refetch: UserRefetch,
  } = useAllUser();
  const {
    data: Ddata,
    error: Derror,
    isLoading: Dloading,
    refetch: DepartRefresh,
  } = useDepartment();
  const { data: ownData, isLoading: ownLoading } = useUser();
 const {isOpen}=useBox();
  if (UserLoading)
    return (
      <p className="text-gray-700 flex justify-center items-center p-8">
        Loading Users...
      </p>
    );
  if (UserError) return <p className="text-red-600 p-8">Failed to load users</p>;

  const handleDepartment = async (id: any, depart: any) => {
    console.log(id, depart);
    const { error } = await supabase
      .from("users")
      .update({ department_id: depart })
      .eq("id", id);
    if (error) {
      setMessage("Failed to update department: " + error.message);
      setShowAlert(true);
    } else {
      setMessage('User Department Updated');
      setShowAlert(true);
      UserRefetch();
    }
  };

  const handleRole = async (id: any, role: any) => {
    console.log(role, id);
    const { error } = await supabase
      .from("users")
      .update({ role: role })
      .eq("id", id);
    if (error) {
      setMessage("Failed to update role");
      setShowAlert(true);
      console.log("Failed to update role: " + error.message);
    } else {
      setMessage('User role updated');
      setShowAlert(true);
      UserRefetch();
    }
  };

  const handleDelete = async (id: any) => {
    console.log(id);
    const confirm = window.confirm(t("confirm_delete_user"));
    if (!confirm) {
      return;
    }

    if (ownData?.id === id) {
        setMessage(t("cannot_delete_self"));
        setShowAlert(true);
        return;
    }

    const { error, data } = await supabaseAdmin.auth.admin.deleteUser(id);

    if (error) {
      console.error("Error deleting user from Auth:", error);
      setMessage(t("error_deleting_auth"));
      setShowAlert(true);
      return;
    }

    const { error: tableError } = await supabaseAdmin
      .from("users")
      .delete()
      .eq("id", id);

    if (tableError) {
      console.error("Error deleting user from users table:", tableError);
      setMessage(t("error_deleting_table"));
      setShowAlert(true);
      return;
    }

    setMessage(t("user_deleted_successfully"));
    setShowAlert(true);
    UserRefetch();
  };

  return (
    <div className="p-4 bg-white rounded-xl shadow-lg min-h-[400px]">
      {isOpen && <NewFileBox/>}
      <div>
        <h1 className="font-bold text-xl text-gray-900">{t("manage_users")}</h1>
        <h1 className="text-sm font-light mt-2 text-gray-600">
          {t("user_text")}
        </h1>
        <hr className="border-gray-200 mt-2 mb-6" />
      </div>
      <div className="">
        <div className="w-full">
          <h1 className="font-semibold text-lg mb-4 text-gray-800">{t("user_list")}</h1>
          {/* Increased vertical spacing between cards */}
          <div className="space-y-3">
            {Array.isArray(UserData) && UserData.length > 0 ? (
              UserData.filter((u) => u && u.id).map((n) => (
                <div
                  key={n.id}
                  // Increased vertical padding from p-3 back to p-4
                  className="flex items-center w-full cursor-pointer bg-white border border-gray-200 rounded-lg p-4 transition duration-150 ease-in-out shadow-sm hover:shadow-md hover:border-blue-300"
                >
                  {/* Avatar size slightly increased */}
                  <img
                    src={n.avatar_url || profileImg}
                    alt={n.name || "User"}
                    className="w-11 h-11 rounded-full object-cover border-2 border-blue-400 mr-4 flex-shrink-0" // Increased size and margin
                  />

                  {/* Main content (name, email, controls) */}
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center relative w-full gap-3">
                    <div className="flex flex-col w-full md:w-auto overflow-hidden">
                        {/* Name font size slightly increased */}
                        <p className="text-base font-medium text-gray-800 flex items-center whitespace-nowrap overflow-hidden text-ellipsis">
                            {n.name || t('Name Not Set')}
                            {ownData?.id === n.id && (
                                <span className="text-xs font-normal text-blue-600 bg-blue-50 py-0.5 px-2 rounded-full ms-3 border border-blue-200">
                                    {t("You")}
                                </span>
                            )}
                        </p>
                        {/* Email font size back to text-sm */}
                        <p className="text-sm font-light text-gray-500 mt-0.5 whitespace-nowrap overflow-hidden text-ellipsis">{n.email}</p>
                    </div>

                    {/* Controls (Role, Department, Delete) - Increased gap */}
                    <div className="flex flex-wrap items-center gap-3">
                        {/* Role Selector - Increased vertical padding and width */}
                        <select
                            onChange={(e) => handleRole(n.id, e.target.value)}
                            value={n.role || "user"}
                            className={`border border-gray-300 rounded-lg py-2 px-3 text-sm text-gray-700 bg-white transition duration-150
                                focus:outline-none focus:ring-2 focus:ring-blue-500 w-32 ${ownData?.id === n.id ? "cursor-not-allowed bg-gray-100" : ""}`} // Increased size and width
                            disabled={ownData?.id === n.id}
                        >
                            <option value="admin">{t("admin")}</option>
                            <option value="user">{t("user")}</option>
                        </select>

                        {/* Department Selector - Increased vertical padding and width */}
                        <select
                            onChange={(e) => handleDepartment(n.id, e.target.value)}
                            value={n.department_id || ""}
                            className="border border-gray-300 rounded-lg py-2 px-3 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 w-40 sm:w-48" // Increased size and width
                        >
                            <option value="" disabled>{t("Select Department")}</option>
                            {Dloading ? (
                                <option disabled>{t("Loading...")}</option>
                            ) : (
                                Ddata?.filter((d) => d && d.id).map((d) => (
                                    <option key={d.id} value={d.id}>
                                        {d.name}
                                    </option>
                                ))
                            )}
                        </select>

                        {/* Delete Button (Icon) - Increased padding and icon size */}
                        <button
                            onClick={() => handleDelete(n.id)}
                            className={`p-2 rounded-lg transition duration-150 ${
                                ownData?.id === n.id
                                    ? "text-gray-400 cursor-not-allowed"
                                    : "text-red-600 hover:bg-red-50 hover:text-red-700"
                            }`}
                            disabled={ownData?.id === n.id}
                            aria-label={t("delete_user")}
                        >
                            <AiOutlineUserDelete className="w-6 h-6" />
                        </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 py-4">{t("no_users_found")}</p>
            )}
          </div>
        </div>
      </div>
      {showAlert && (
        <div className="fixed bottom-4 right-4 z-50">
          <CustomAlert
            message={message}
            onClose={() => {
              UserRefetch();
              setShowAlert(false);
              setMessage("");
            }}
          />
        </div>
      )}
    </div>
  );
};

export default ManageUser;