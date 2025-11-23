import CustomAlert from "../components/CustomAlert";
import supabase from "../database/supabase_client";
import { useDepartment } from "../hooks/useDepartment";
import React, { useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { AiOutlineDelete } from "react-icons/ai";
import { BiSolidEdit } from "react-icons/bi";
import { useTranslation } from "react-i18next";
import { use } from "i18next";
import { useBox } from "../utils/FileContext";
import NewFileBox from "../components/NewFileBox";
type departmentProps = {
  id: string;
  name: string;
};

const ManageDepartment = () => {
  const {isOpen}=useBox();
  const { t } = useTranslation();
  const {
    data: departmentData,
    error,
    isLoading: DepartmentLoading,
    refetch,
  } = useDepartment();
  const [editid, setEditid] = useState("");
  const [editmode, setEditmode] = useState(false);
  const [value, setValue] = useState("");
  const [message, Setmessage] = useState("");
  const [showAlert, setShowAlert] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isLoading },
  } = useForm<departmentProps>();

  if (DepartmentLoading)
    return (
      // Light theme loading text
      <p className="text-gray-700 flex justify-center items-center">
        Loading departments...
      </p>
    );
  if (error) return <p className="text-red-600">Failed to load files</p>;

  const onSubmit: SubmitHandler<departmentProps> = async (data) => {
    const trimName = data.name.trim().toLowerCase();

    const isDuplicate = departmentData.some(
      (de: any) => de.name.trim().toLowerCase() === trimName
    );

    if (isDuplicate) {
      Setmessage("Department already exist");
      setShowAlert(true);
      return;
    }

    if (editmode && editid) {
      // Check for no change
      const old = departmentData.find((dep) => dep.id === editid);
      if (old?.name.trim().toLowerCase() === value.trim().toLowerCase()) {
        Setmessage("No change detected");
        setShowAlert(true);
        setValue("");
        reset({ name: "" });
        return;
      }

      const { error: UpdateError, data: updatedData } = await supabase
        .from("departments")
        .update({ name: data.name })
        .eq("id", editid)
        .select();

      if (UpdateError) {
        Setmessage("Update failed");
        setShowAlert(true);
        setValue("");
        reset({ name: "" });
        return;
      }
      Setmessage("Department updated successfully");
      setShowAlert(true);
      setEditid("");
      setValue("");
      setEditmode(false);
      refetch();
      setValue("");
      reset({ name: "" });
      return;
    } else {
      try {
        const { error: insertError } = await supabase
          .from("departments")
          .insert([{ name: data.name }]);
        if (insertError) {
          Setmessage("Something went wrong");
          setShowAlert(true);
          return;
        }
      } catch (error) {
        Setmessage("Something went wrong");
        setShowAlert(true);
        return;
      }
      Setmessage("Department added successfully");
      setShowAlert(true);
      refetch();
      reset();
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error: DeleteError } = await supabase
        .from("departments")
        .delete()
        .eq("id", id);
      if (DeleteError) {
        Setmessage("Can't delete this Department");
        setShowAlert(true);
        return;
      }
    } catch (error) {
      Setmessage("Something went wrong");
      setShowAlert(true);
      return;
    }
    Setmessage("Department deleted successfully");
    setShowAlert(true);
    refetch();
  };

  const handleEdit = async (id: string, name: string) => {
    setEditid(id);
    setEditmode(true);
    setValue(name);
    reset({ name });
  };

  return (
    // Component container with light text colors
    <div className="text-gray-800 p-4 bg-white rounded-lg shadow-md">
      {isOpen && <NewFileBox/>}
      <div>
        {/* Headings using dark text for light background */}
        <h1 className="font-bold text-xl text-gray-900">{t("manage_departments")}</h1>
        <h1 className="text-sm font-light mt-2 text-gray-600">
          {t("department_text")}
        </h1>
        {/* Separator as a light line */}
        <hr className="border-gray-200 mt-2 mb-6" />
      </div>
      <div className="flex flex-row justify-between gap-8">
        {/* departmentList */}
        <div className="w-full lg:w-1/2">
          <h1 className="font-semibold text-lg mb-4 text-gray-800">{t("department_list")}</h1>
          <div className="space-y-3">
            {departmentData?.map((n) => (
              <div
                key={n.id}
                // Department item: White background, light gray border
                className={`flex flex-col w-full cursor-pointer bg-white border rounded-lg p-3 transition duration-150 ease-in-out shadow-sm
                hover:shadow-md hover:border-blue-400
                ${
                  // Highlight for editing: Primary blue background with white text
                  editid === n.id
                    ? "bg-blue-600 text-white border-blue-700 shadow-lg"
                    : "text-gray-800 border-gray-200"
                }`}
              >
                <div className="flex flex-row justify-between items-center">
                  <p className="text-sm font-medium">{n.name}</p>
                  <div className="flex flex-row gap-3">
                    <AiOutlineDelete
                      // Icons are white when active/edited, or gray/blue otherwise
                      className={editid === n.id ? "text-white cursor-pointer hover:text-red-300 w-5 h-5" : "text-red-500 cursor-pointer hover:text-red-600 w-5 h-5"}
                      onClick={() => handleDelete(n.id)}
                    />
                    <BiSolidEdit
                      className={editid === n.id ? "text-white cursor-pointer hover:text-blue-300 w-5 h-5" : "text-blue-600 cursor-pointer hover:text-blue-700 w-5 h-5"}
                      onClick={() => handleEdit(n.id, n.name)}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* addDepartment */}
        <div className="w-full lg:w-1/2">
          <h1 className="font-semibold text-lg mb-4 text-gray-800">{t("add_new_department")}</h1>
          <form onSubmit={handleSubmit(onSubmit)}>
            {/* Form container: Light border, white background */}
            <div className="border border-gray-300 bg-white shadow-lg p-6 rounded-xl flex flex-col gap-6">
              <div className="flex flex-col gap-3">
                <label className="text-sm font-medium text-gray-700">{t("enter_department_name")}</label>
                <input
                  type="text"
                  {...register("name", {
                    required: true,
                    validate: (v) => v.trim() !== "",
                  })}
                  value={value}
                  onChange={(e) => {
                    setValue(e.target.value);
                  }}
                  // Input field styling: Light border, focus with blue ring
                  className="border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 p-3 bg-gray-50 text-gray-800 transition duration-150"
                  placeholder={t("e.g. Computer Science, Accounting")}
                />
                {errors.name && <span className="text-xs text-red-600 mt-1">{t('department_name_required')}</span>}
              </div>

              <div className="flex justify-end pt-2 gap-3">
                {/* Submit/Update Button: Blue background, white text */}
                <button
                  disabled={isLoading || DepartmentLoading}
                  className={`text-center py-2 cursor-pointer px-8 rounded-lg transition duration-150 ease-in-out font-semibold shadow-md ${
                    (isLoading || DepartmentLoading)
                      ? "bg-gray-400 text-gray-600 cursor-not-allowed"
                      : "bg-blue-600 text-white hover:bg-blue-700"
                  }`}
                >
                  {editmode ? t("update") : t("add")}
                </button>
                {editmode && (
                  // Cancel Button: White background, blue text (secondary action)
                  <button
                    type="button"
                    disabled={isLoading || DepartmentLoading}
                    onClick={() => {
                      setEditid("");
                      setValue("");
                      setEditmode(false);
                      reset();
                    }}
                    className="bg-white text-blue-600 border border-blue-600 py-2 px-8 rounded-lg transition duration-150 ease-in-out font-semibold hover:bg-blue-50 hover:text-blue-700 shadow-md"
                  >
                    {t("cancel")}
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>
      {showAlert && (
        <CustomAlert
          message={message}
          onClose={() => {
            setShowAlert(false);
            Setmessage("");
          }}
        />
      )}
    </div>
  );
};

export default ManageDepartment;