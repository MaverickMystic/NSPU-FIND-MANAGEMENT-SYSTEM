import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, SubmitHandler } from "react-hook-form";
import { password, PasswordSchema } from "../schema/inputSchema";
import supabase from "../database/supabase_client";
import { useUser } from "../hooks/useUser";
import { useState } from "react";
import CustomAlert from "../components/CustomAlert";
import { useTranslation } from "react-i18next";

const ManagePassword = () => {
  const { t } = useTranslation();
  const { data: UserInfo } = useUser();
  const [message, setMessage] = useState("");
  const [showAlert, setShowAlert] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<password>({
    resolver: zodResolver(PasswordSchema),
  });

  const onSubmit: SubmitHandler<password> = async (data) => {
    if (!UserInfo?.email) return;

    const { oldPassword, newPassword } = data;

    const { error: loginError } = await supabase.auth.signInWithPassword({
      email: UserInfo.email,
      password: oldPassword,
    });

    if (loginError) {
      setMessage("Old password is incorrect");
      setShowAlert(true);
      return;
    }

    const { error: updateError } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (updateError) {
      setMessage("Error updating password. Try logging in again.");
    } else {
      setMessage("Password updated successfully!");
    }

    setShowAlert(true);
    reset();
  };

  return (
    <div>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 gap-6">
          <PasswordInput label={t("old_password")} {...register("oldPassword")} error={errors.oldPassword?.message} />
          <PasswordInput label={t("new_password")} {...register("newPassword")} error={errors.newPassword?.message} />
          <PasswordInput label={t("confirm_password")} {...register("confirmPassword")} error={errors.confirmPassword?.message} />
        </div>

        <div className="flex justify-end pt-6 border-t">
          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full md:w-auto px-6 py-3 rounded-lg text-white font-semibold transition ${
              isSubmitting
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700 shadow-sm"
            }`}
          >
            {isSubmitting ? t("updating...") : t("update_password")}
          </button>
        </div>
      </form>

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

const PasswordInput = ({ label, error, ...rest }: any) => (
  <div className="flex flex-col">
    <label className="font-medium text-sm text-gray-700 mb-1">{label}</label>
    <input
      type="password"
      {...rest}
      className="p-3 border border-gray-300 rounded-lg text-sm text-gray-800 focus:ring-blue-500 focus:border-blue-500"
    />
    {error && <span className="text-xs text-red-600 mt-1">{error}</span>}
  </div>
);

export default ManagePassword;
