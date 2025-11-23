import { zodResolver } from "@hookform/resolvers/zod";
import { SubmitHandler, useForm } from "react-hook-form";
import { profile, UserSchema } from "../schema/inputSchema";
import { useUser } from "../hooks/useUser";
import { useDepartment } from "../hooks/useDepartment";
import supabase from "../database/supabase_client";
import ManagePassword from "./ManagePassword";
import profileImg from "../images/user.png";
import { useEffect, useState } from "react";
import CustomAlert from "../components/CustomAlert";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useBox } from "../utils/FileContext";
import NewFileBox from "../components/NewFileBox";

const Profile = () => {
  const{isOpen}=useBox();
  const { t } = useTranslation();
  const { data: UserData, refetch } = useUser();
  const { data: Ddata } = useDepartment();
  const [avatar, setAvatar] = useState<string>(
    UserData?.avatar_url || profileImg
  );
  const [selectFile, setSelectFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const [showAlert, setShowAlert] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<profile>({
    resolver: zodResolver(UserSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      university: "",
    },
  });

  const department = Ddata?.find((d) => d.id === UserData?.department_id);
  const departmentName = department?.name || "";

  useEffect(() => {
    if (UserData) {
      reset({
        name: UserData.name ?? "",
        email: UserData.email ?? "",
        phone: UserData.phone ?? "",
        university: UserData.university ?? "",
      });
    }
  }, [UserData, reset]);

  useEffect(() => {
    if (UserData?.avatar_url) {
      setAvatar(UserData.avatar_url);
    }
  }, [UserData]);

  const watchValues = watch();
  const isSame =
    UserData?.name === watchValues.name &&
    UserData?.email === watchValues.email &&
    UserData?.phone === watchValues.phone &&
    UserData?.university === watchValues.university;

  const imageOnChangeHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setSelectFile(file);
      if (reader.readyState === 2) {
        setAvatar(reader.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const ImageUpload = async () => {
    if (!selectFile || !UserData?.id) {
      setMessage("Please select an image");
      setShowAlert(true);
      return;
    }

    try {
      const userId = UserData.id;
      const fileExt = selectFile.name.split(".").pop();
      const filePath = `${userId}/${Date.now()}.${fileExt}`;

      // delete old avatar if exists
      const { data: PfData } = await supabase
        .from("users")
        .select("avatar_url")
        .eq("id", userId)
        .single();

      if (PfData?.avatar_url) {
        const oldFilePath = `${userId}/${PfData.avatar_url.split("/").pop()}`;
        await supabase.storage.from("avatar").remove([oldFilePath]);
      }

      // upload new file
      const { error: uploadError } = await supabase.storage
        .from("avatar")
        .upload(filePath, selectFile, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: url } = supabase.storage
        .from("avatar")
        .getPublicUrl(filePath);

      setAvatar(url.publicUrl);
      await supabase
        .from("users")
        .update({ avatar_url: url.publicUrl })
        .eq("id", userId);

      setMessage("Avatar uploaded successfully");
      setShowAlert(true);
      refetch();
    } catch (err) {
      console.error("Upload error:", err);
      setMessage("Failed to upload avatar");
      setShowAlert(true);
    }
  };

  const onSubmit: SubmitHandler<profile> = async (data) => {
    try {
      const { error } = await supabase
        .from("users")
        .update({
          name: data.name,
          email: data.email,
          phone: data.phone,
          university: data.university,
        })
        .eq("id", UserData.id);

      if (error) throw error;

      setMessage("Profile updated successfully");
      setShowAlert(true);
      refetch();
    } catch (err) {
      setMessage("Error updating info");
      setShowAlert(true);
    }
  };

  return (
    <div className="p-6 md:p-10 bg-gray-50 min-h-screen">
      {isOpen && <NewFileBox />}
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
          {/* Avatar Card */}
          <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 flex flex-col items-center">
            <img
              src={avatar}
              alt="Profile"
              className="w-32 h-32 rounded-full object-cover border-4 border-blue-500 shadow-md"
            />
            <label className="mt-6 w-full text-center text-sm font-medium text-gray-700 bg-gray-100 py-2 px-3 rounded-lg cursor-pointer hover:bg-gray-200 border border-gray-300 transition">
              {selectFile ? selectFile.name : t("select_image")}
              <input
                type="file"
                accept="image/*"
                onChange={imageOnChangeHandler}
                className="hidden"
              />
            </label>
            <button
              onClick={ImageUpload}
              type="button"
              disabled={!selectFile}
              className={`w-full mt-4 p-2.5 rounded-lg text-white font-semibold transition ${
                selectFile
                  ? "bg-blue-600 hover:bg-blue-700 shadow-sm"
                  : "bg-gray-400 cursor-not-allowed"
              }`}
            >
              {t("upload")}
            </button>
          </div>

          {/* Info Card */}
          <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-md border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-800 border-b pb-3 mb-6">
              {t("manage_profile")}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input label={t("name")} {...register("name")} error={errors.name?.message} />
              <Input label={t("email")} {...register("email")} disabled />
              <Input label={t("role")} value={UserData?.role} disabled />
              <Input label={t("phone")} {...register("phone")} error={errors.phone?.message} />
              <Input label={t("department")} value={departmentName} disabled />
              <Input
                label={t("university/ministry")}
                {...register("university")}
                error={errors.university?.message}
              />
            </div>

            <div className="flex justify-end mt-8 pt-4 border-t">
              <button
                type="submit"
                disabled={isSame}
                className={`w-full md:w-1/3 p-3 rounded-lg text-white font-semibold transition ${
                  isSame
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-700 shadow-sm"
                }`}
              >
                {t("update")}
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Manage Password */}
      <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 mb-10">
        <h2 className="text-2xl font-bold text-gray-800 border-b pb-3 mb-4">
          {t("manage_password")}
        </h2>
        <ManagePassword />
      </div>

      {showAlert && (
        <div className="fixed bottom-4 right-4 z-50">
          <CustomAlert
            message={message}
            onClose={() => {
              setShowAlert(false);
              setMessage("");
            }}
          />
        </div>
      )}
    </div>
  );
};

// small input component for reuse
const Input = ({
  label,
  error,
  disabled,
  ...rest
}: any) => (
  <div className="flex flex-col">
    <label className="font-medium text-sm text-gray-700 mb-1">{label}</label>
    <input
      {...rest}
      disabled={disabled}
      className={`p-3 border rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500 ${
        disabled
          ? "bg-gray-100 text-gray-500 cursor-not-allowed border-gray-300"
          : "bg-white text-gray-800 border-gray-300"
      }`}
    />
    {error && <span className="text-xs text-red-600 mt-1">{error}</span>}
  </div>
);

export default Profile;
