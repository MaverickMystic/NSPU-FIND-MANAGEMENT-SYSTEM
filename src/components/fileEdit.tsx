import { zodResolver } from "@hookform/resolvers/zod";
import React, { useEffect, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { MdOutlineFileUpload } from "react-icons/md";
import { updateFile, updateFileSchema } from "../schema/inputSchema";
import { useBox } from "../utils/FileContext";
import supabase from "../database/supabase_client";
import mime from "mime";
import { useFile } from "../hooks/useFile";
import { useCategory } from "../hooks/useCategory";
import { useDepartment } from "../hooks/useDepartment";
import CustomAlert from "./CustomAlert";
import { useTranslation } from "react-i18next";
type FileRow = {
  id: string;
  name: string;
  category_id: string;
  department_ids: any;
  duedate: string | null;
  sender: string;
  receiver: string;
  visible: boolean;
  important: boolean;
  inboxoroutbox: string;
  size: number | null;
};

type FileEditProps = {
  fileId: string;
  file: FileRow;
  onClose: () => void;
};

const FileEdit = ({ file, onClose, fileId }: FileEditProps) => {
  const { t } = useTranslation();
  const {
    register,
    setValue,
    handleSubmit,
    watch,
    formState: { errors, isLoading },
  } = useForm<updateFile>({
    resolver: zodResolver(updateFileSchema),
    defaultValues: {
      name: file.name,
      category_id: file.category_id,
      department_ids: file.department_ids,
      duedate: file.duedate
        ? new Date(file.duedate).toISOString().slice(0, 16)
        : "",
      sender: file.sender,
      receiver: file.receiver,
      visible: file.visible,
      important: file.important,
      inboxoroutbox: file.inboxoroutbox,
    },
  });
  const [message, Setmessage] = useState("");
  const [showAlert, setShowAlert] = useState(false);
  const selectedDepartments: string[] = (watch("department_ids") || []) as string[];
  const { data: Cdata, error: Cerror, isLoading: CategoryLoading } = useCategory();
  const { data: Ddata, error: Derror, isLoading: Dloading } = useDepartment();
  const [isDropdownOpen, setDropdownOpen] = useState(false);

  const onSubmit: SubmitHandler<updateFile> = async (data) => {
    const { data: UpdateData, error: UpdateError } = await supabase
      .from("files")
      .update({
        name: data.name,
        category_id: data.category_id,
        department_ids: data.department_ids,
        duedate: data?.duedate || null,
        sender: data?.sender,
        receiver: data.receiver,
        visible: data.visible,
        important: data.important,
        inboxoroutbox: data.inboxoroutbox,
      })
      .eq("id", file.id);
    if (UpdateError) {
      Setmessage("Something went wrong");
      setShowAlert(true);
      return;
    }
    Setmessage("Updated Successfully");
    setShowAlert(true);
    onClose();
  };

  if (Dloading || CategoryLoading)
    return (
      <p className="text-black flex justify-center items-center">Loading...</p>
    );
  if (Derror || Cerror) return <p className="text-red-500">Failed to load data</p>;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Edit file"
        className="w-full max-w-3xl rounded-lg shadow-2xl overflow-hidden"
      >
        {/* Blue header to match NewFileBox */}
        <div className="flex items-center justify-between px-6 py-4 bg-blue-600">
          <h3 className="text-lg font-semibold text-white">{t("edit_file")}</h3>
          <div className="flex items-center gap-3">
            <select
              {...register("inboxoroutbox")}
              className="rounded px-3 py-2 text-sm bg-white text-blue-700"
            >
              <option value="inbox">{t("inbox_file")}</option>
              <option value="outbox">{t("outbox_file")}</option>
            </select>
            <button
              aria-label="Close"
              onClick={onClose}
              className="text-white text-xl"
            >
              ✕
            </button>
          </div>
        </div>

        {/* White body card */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="bg-white px-8 py-6 grid grid-cols-1 gap-5"
        >
          <div>
            <label className="text-sm font-medium text-slate-700">{t("file_name")}</label>
            <input
              {...register("name")}
              type="text"
              className="mt-2 w-full rounded px-3 py-2 border border-black/20 bg-white text-slate-800 text-sm"
              placeholder="Enter file name"
            />
            {errors.name && (
              <div className="text-xs text-red-600 mt-1">
                {errors.name.message as string}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-slate-700">{t("file_category")}</label>
              <select
                {...register("category_id")}
                className="mt-2 w-full rounded px-3 py-2 border border-black/20 bg-white text-slate-800 text-sm"
              >
                <option value="">{t("select_category")}</option>
                {Cdata?.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.name}
                  </option>
                ))}
              </select>
              {errors.category_id && (
                <div className="text-xs text-red-600 mt-1">
                  {errors.category_id.message as string}
                </div>
              )}
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700">{t("file_department")}</label>
              <div className="relative mt-2">
                <button
                  type="button"
                  onClick={() => setDropdownOpen(!isDropdownOpen)}
                  className="w-full text-left rounded px-3 py-2 border border-black/20  bg-white text-slate-800 text-sm"
                >
                  {selectedDepartments.length > 0
                    ? selectedDepartments
                        .map((id) => Ddata.find((d) => d.id === id)?.name)
                        .join(", ")
                    : "Select Departments"}
                </button>
                {isDropdownOpen && (
                  <div className="absolute z-20 mt-2 w-full bg-white border border-black/20 rounded shadow max-h-48 overflow-y-auto">
                    {Ddata?.map((dept) => (
                      <div
                        key={dept.id}
                        className={`px-3 py-2 text-sm cursor-pointer ${
                          selectedDepartments.includes(dept.id) ? "bg-blue-50" : ""
                        }`}
                        onClick={() => {
                          const current = selectedDepartments;
                          if (current.includes(dept.id)) {
                            setValue(
                              "department_ids",
                              current.filter((id) => id !== dept.id)
                            );
                          } else {
                            setValue("department_ids", [...current, dept.id]);
                          }
                        }}
                      >
                        {dept.name}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {errors.department_ids && (
                <div className="text-xs text-red-600 mt-1">
                  {errors.department_ids.message as string}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-slate-700">{t("due_date")+t("optional")}</label>
              <input
                type="datetime-local"
                {...register("duedate")}
                className="mt-2 w-full rounded px-3 py-2 border border-black/20 bg-white text-slate-800 text-sm"
              />
              {errors.duedate && (
                <div className="text-xs text-red-600 mt-1">
                  {errors.duedate.message as string}
                </div>
              )}
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700">{t("sender")+t("optional")}</label>
              <input
                {...register("sender")}
                type="text"
                className="mt-2 w-full rounded px-3 py-2 border border-black/20 bg-white text-slate-800 text-sm"
              />
              {errors.sender && (
                <div className="text-xs text-red-600 mt-1">
                  {errors.sender.message as string}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 items-center">
       

            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-slate-700">{t("mark_as_important")}</label>
                <input
                  {...register("important")}
                  type="checkbox"
                  className="scale-110 accent-blue-600"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-4 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-black/20 bg-white text-blue-700 text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 text-sm"
            >
              Update
            </button>
          </div>
        </form>

        {showAlert && (
          <CustomAlert
            message={message}
            onClose={() => {
              setShowAlert(false);
              Setmessage("");
              if (message === "Updated Successfully") {
                onClose();
              }
            }}
          />
        )}
      </div>
    </div>
  );
};

export default FileEdit;