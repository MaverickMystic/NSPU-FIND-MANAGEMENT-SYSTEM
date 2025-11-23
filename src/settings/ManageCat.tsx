import CustomAlert from "../components/CustomAlert";
import supabase from "../database/supabase_client";
import { useCategory } from "../hooks/useCategory";
import React, { useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { AiOutlineDelete } from "react-icons/ai";
import { BiSolidEdit } from "react-icons/bi";
import { useTranslation } from "react-i18next";
import { useBox } from "../utils/FileContext";
import NewFileBox from "../components/NewFileBox";
type categoryProps = {
  id?: string;
  name?: string;
};

const ManageCat = () => {
  const {isOpen}=useBox();
  const { t } = useTranslation();
  const {
    data: CategoryData,
    error,
    isLoading: CategoryLoading,
    refetch,
  } = useCategory();
  const [category, setCategory] = useState("");
  const [editid, setEditid] = useState("");
  const [editmode, setEditmode] = useState<boolean>(false);
  const [value, setValue] = useState("");
  const [message, Setmessage] = useState("");
  const [showAlert, setShowAlert] = useState(false);

  const {
    handleSubmit,
    register,
    formState: { errors, isLoading },
    reset,
  } = useForm<categoryProps>();

  if (CategoryLoading)
    return (
      // Changed text color for light theme
      <p className="text-gray-700 flex justify-center items-center">
        Loading categories...
      </p>
    );
  if (error) return <p className="text-red-600">Failed to load files</p>; // Changed red shade

  //   submitCatefory
  const onSubmit: SubmitHandler<categoryProps> = async (data) => {
    const trimName = data.name.trim().toLowerCase();
    const isDuplicate = CategoryData.some(
      (cat: any) => cat.name.trim().toLowerCase() === trimName
    );

    if (isDuplicate) {
      Setmessage("Category already exist");
      setShowAlert(true);
      return;
    }

    try {
      if (editid && editmode) {
        const old = CategoryData.find((cat) => cat.id === editid);
        if (old?.name.trim().toLowerCase() === value.trim().toLowerCase()) {
          Setmessage("No change detected");
          setShowAlert(true);
          return;
          setValue("");
          reset({ name: "" });
        }
        const { error: UpdateError, data: UpdatedData } = await supabase
          .from("categories")
          .update({ name: data.name })
          .eq("id", editid)
          .select();

        if (UpdateError) {
          Setmessage("Update Failed");
          setShowAlert(true);
          setValue("");
          reset({ name: "" });
          return;
        }
        Setmessage("Updated Successfully");
        setShowAlert(true);
        setEditid("");
        setValue("");
        setEditmode(false);
        refetch();
        setValue("");
        reset({ name: "" });
        return;
      }

      const { error: SubmitError } = await supabase
        .from("categories")
        .insert([{ name: data.name }]);
      if (SubmitError) {
        Setmessage("Failed to add Category");
        setShowAlert(true);
        return;
      }
      Setmessage("Category added successfully");
      setShowAlert(true);
      reset();
    } catch (error) {
      Setmessage("Something went wrong");
      setShowAlert(true);
      return;
    }
    refetch();
  };

  //   deleteCategory
  const handleDelete = async (id: string) => {
    console.log(id);

    try {
      const { error: DeleteError } = await supabase
        .from("categories")
        .delete()
        .eq("id", id);
      if (DeleteError) {
        alert("Failed to Delete");
        return;
      }
    } catch (error) {
      Setmessage("Something went wrong");
      setShowAlert(true);
      return;
    }
    Setmessage("Category deleted successfully");
    setShowAlert(true);
    refetch();
  };

  const handleEdit = async (id: string, name: string) => {
    setEditmode(true);
    setEditid(id);
    setValue(name);
    reset({ name });
  };

  return (

    <div className="text-gray-800 p-4 bg-white rounded-lg">
      {isOpen && <NewFileBox/>}
      <div>
        {/* Changed heading text color to a darker tone */}
        <h1 className="font-bold text-xl text-gray-900">{t("manage_categories")}</h1>
        {/* Lightened description text */}
        <h1 className="text-sm font-light mt-2 text-gray-600">
          {t("category_text")}
        </h1>
        {/* Changed separator to light gray border */}
        <hr className="border-gray-200 mt-2 mb-6" />
      </div>
      <div className="flex flex-row justify-between gap-8">
        {/* categoryList */}
        <div className="w-full lg:w-1/2">
          <h1 className="font-semibold text-lg mb-4 text-gray-800">{t("category_list")}</h1>
          <div className="space-y-3">
            {CategoryData?.map((n) => (
              <div
                key={n.id}
                // Category item: White background, light gray border
                className={`flex flex-col w-full cursor-pointer bg-white border rounded-lg p-3 transition duration-150 ease-in-out shadow-sm
                // Highlight on hover: Subtle blue border and text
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

        {/* addCategory */}
        <div className="w-full lg:w-1/2">
          <h1 className="font-semibold text-lg mb-4 text-gray-800">{t("add_new_category")}</h1>
          <form onSubmit={handleSubmit(onSubmit)}>
            {/* Form container: Light border, white background */}
            <div className="border border-gray-300 bg-white shadow-lg p-6 rounded-xl flex flex-col gap-6">
              <div className="flex flex-col gap-3">
                <label className="text-sm font-medium text-gray-700">{t("enter_category_name")}</label>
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
                  placeholder={t("e.g. Science, Fiction")}
                />
                {errors.name && <span className="text-xs text-red-600 mt-1">{t('category_name_required')}</span>}
              </div>

              <div className="flex justify-end pt-2">
                {/* Submit/Update Button: Blue background, white text */}
                <button
                  disabled={isLoading || CategoryLoading}
                  className={`text-center py-2 cursor-pointer px-8 rounded-lg transition duration-150 ease-in-out font-semibold shadow-md ${
                    (isLoading || CategoryLoading)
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
                    className="bg-white text-blue-600 border border-blue-600 ms-3 py-2 text-center cursor-pointer px-8 rounded-lg transition duration-150 ease-in-out font-semibold hover:bg-blue-50 hover:text-blue-700 shadow-md"
                    onClick={() => {
                      setEditmode(false);
                      setEditid("");
                      setValue("");
                      reset();
                    }}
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

export default ManageCat;