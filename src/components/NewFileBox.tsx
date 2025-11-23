import { zodResolver } from "@hookform/resolvers/zod";
import React, { useEffect, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { MdOutlineFileUpload } from "react-icons/md";
import { newFileSchema } from "../schema/inputSchema";
import { newFile } from "../schema/inputSchema";
import { useBox } from "../utils/FileContext";
import supabase from "../database/supabase_client";
import mime from "mime";
import { useFile } from "../hooks/useFile";
import { useCategory } from "../hooks/useCategory";
import { useDepartment } from "../hooks/useDepartment";
import CustomAlert from "./CustomAlert";
import { useAllUser } from "../hooks/useAllUser";
import { useTranslation } from "react-i18next";
import NSPU from "../../public/nspu.png";
type FileRow = {
  id: string;
  name: string;
  path: string;
  filetype: string;
  category_id: string;
  department_ids: string[];
  duedate: string | null;
  sender: string;
  receiver: string;
  visible: boolean;
  important: boolean;
  inboxoroutbox: string;
  size: number | null;
};

// Type for insertion (omit id)
type InsertFileRow = Omit<FileRow, "id">;

const NewFileBox = () => {
  const { t } = useTranslation();
  const { isOpen, setOpen } = useBox();
  const [filePath, setFilePath] = useState<string>("");
  const [filename, setFilename] = useState<string>("");
  const [filetype, setfiletype] = useState<string>("");
  const [fileBuffer, setFileBuffer] = useState<Uint8Array | null>(null);
  const [size, setsize] = useState<number | null>(null);
  const { refetch } = useFile();
  const [isDropdownOpen, setDropdownOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const { isLoading: UserLoading, data: AllUser } = useAllUser();
  const {
    data: Cdata,
    error: Cerror,
    isLoading: CategoryLoading,
  } = useCategory();
  const { data: Ddata, error: Derror, isLoading: Dloading } = useDepartment();
  const [message, Setmessage] = useState("");
  const [showAlert, setShowAlert] = useState(false);

  const {
    register,
    setValue,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<newFile>({
    resolver: zodResolver(newFileSchema),
  });

  const selectedInOut = watch("inboxoroutbox");
  useEffect(() => {
    if (selectedInOut === "school") {
      const allDeptIds = Ddata?.map((d: any) => d.id) || [];
      setValue("department_ids", allDeptIds);
    }
  }, [selectedInOut, setValue, Ddata]);

  const selectedDepartments: string[] = (watch("department_ids") || []) as string[];

  if (Dloading || CategoryLoading)
    return (
      <p className="text-black flex justify-center items-center">Loading...</p>
    );
  if (Derror || Cerror) return <p className="text-red-500">Failed to load data</p>;

  const chooseFile = async () => {
    try {
      const path = await window.electronAPI.openFileDialog();
      const fullPath = Array.isArray(path) ? path[0] : path;
      if (!fullPath) return;
      setFilePath(fullPath);
      const name = fullPath.split(/[/\\]/).pop() || "";
      setFilename(name);
      const extension = fullPath.split(".").pop()?.toLowerCase() || "";
      setfiletype(extension);

      const fileBytes: Uint8Array = await window.electronAPI.readFile(fullPath);
      const s = fileBytes.length;
      setsize(s);
      setFileBuffer(fileBytes);

      setValue("name", name);
      setValue("size", s);
      setValue("path", fullPath);
      setValue("filetype", extension);
    } catch (err) {
      console.error("chooseFile error", err);
      Setmessage("Failed to read file");
      setShowAlert(true);
    }
  };

  const onSubmit: SubmitHandler<newFile> = async (data) => {
    setIsUploading(true);
    try {
      if (!fileBuffer) {
        Setmessage("Please choose a file first");
        setShowAlert(true);
        setIsUploading(false);
        return;
      }

      const format = (str: string) =>
        str
          .trim()
          .replace(/[\s\u200B-\u200D\uFEFF]/g, "_")
          .replace(/[^a-zA-Z0-9_\-\.\/]/g, "");

      const categoryName = Cdata?.find((c: any) => c.id === data.category_id)?.name || "uncategorized";
      const originalName = (filePath.split(/[/\\]/).pop() || filename || "file").toString();
      const uniqueName = `${categoryName}/${Date.now()}_${originalName}`;
      const realName = format(uniqueName);

       const mimeType = mime.getType(originalName) || "application/octet-stream";
      const fileBlob = new Blob([new Uint8Array(fileBuffer)], { type: mimeType });
      const dueDateValue = data.duedate === "" ? null : data.duedate;
      const { data: UploadData, error: UploadError } = await supabase.storage
        .from("userfile")
        .upload(realName, fileBlob, { upsert: true });

      if (UploadError) {
        Setmessage("File Upload Failed");
        setShowAlert(true);
        setIsUploading(false);
        return;
      }

      const { error: insertError, data: insertData } = await supabase
        .from("files")
        .insert<InsertFileRow>([
          {
            name: data.name,
            path: uniqueName,
            filetype: data.filetype,
            category_id: data.category_id,
            department_ids: data.department_ids,
            duedate: dueDateValue,
            sender: data.sender,
            receiver: data.receiver,
            visible: data.visible,
            important: data.important,
            inboxoroutbox: data.inboxoroutbox,
            size: size,
          },
        ])
        .select()
        .single();

      if (insertError || !insertData) {
        Setmessage("Something went wrong");
        setShowAlert(true);
        setIsUploading(false);
        return;
      }

      // Notifications
      if (!data.department_ids || data.department_ids.length === 0 || data.inboxoroutbox === "school") {
        if (!UserLoading && AllUser) {
          const notifications = AllUser.map((u: any) => ({
            file_id: insertData.id,
            user_id: u.id,
            newfile: true,
            is_read: false,
            one_day: false,
            two_day: false,
            three_day: false,
            four_day: false,
            five_day: false,
          }));
          await supabase.from("notifications").insert(notifications);
        }
      } else {
        const { data: deptUser, error: deptError } = await supabase
          .from("users")
          .select("id")
          .in("department_id", data.department_ids);

        if (!deptError && deptUser && deptUser.length > 0) {
          const notifications = deptUser.map((u: any) => ({
            file_id: insertData.id,
            user_id: u.id,
            newfile: true,
            is_read: false,
            one_day: false,
            two_day: false,
            three_day: false,
            four_day: false,
            five_day: false,
          }));
          await supabase.from("notifications").insert(notifications);
        }
      }

      Setmessage("File Uploaded Successfully");
      setShowAlert(true);
      refetch();

      setTimeout(() => setOpen(false), 600);
    } catch (err) {
      console.error(err);
      Setmessage("Unexpected error occurred");
      setShowAlert(true);
    } finally {
      setIsUploading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Upload new file"
        className="w-full max-w-3xl rounded-lg shadow-2xl overflow-hidden"
      >
        {/* blue header to match sidebar */}
        <div className="flex items-center justify-between px-6 py-4 bg-blue-600">
         <div className="w-8"> <img src={NSPU} className="w-full"/></div>
          <div className="flex items-center gap-3">
            <select
              {...register("inboxoroutbox")}
              className="rounded px-3 py-2 text-sm bg-white text-blue-700"
            >
              <option value="inbox">{t("inbox_file")}</option>
              <option value="outbox">{t("outbox_file")}</option>
              <option value="school">{t("school_file")}</option>
            </select>
            <button
              aria-label="Close"
              onClick={() => setOpen(false)}
              className="text-white text-xl"
            >
              ✕
            </button>
          </div>
        </div>

        {/* white body card */}
        <form onSubmit={handleSubmit(onSubmit)} className="bg-white px-8 py-6 grid grid-cols-1 gap-5">
          <div
            onClick={chooseFile}
            className="rounded-md border-2 border-dashed border-blue-200 p-6 flex flex-col items-center justify-center gap-3 cursor-pointer hover:bg-blue-50 transition min-h-[120px]"
          >
            <MdOutlineFileUpload className="text-4xl text-blue-600" />
            <div className="text-base font-medium text-slate-800">{filename || t("click_to_select_file")}</div>
            <div className="text-sm text-slate-400 break-words w-full text-center">{filePath}</div>
            <input type="hidden" {...register("path")} />
            <input type="hidden" {...register("filetype")} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-slate-700">{t("file_name")}</label>
              <input
                {...register("name")}
                type="text"
                className="mt-2 w-full rounded px-3 py-2 border border-black/20 bg-white text-black text-sm"
                placeholder={t("enter_file_name")}
                onChange={(e) => setFilename(e.target.value)}
              />
              {errors.name && <div className="text-xs text-red-600 mt-1">{errors.name.message as string}</div>}
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700">{t("file_category")}</label>
              <select
                {...register("category_id")}
                className="mt-2 w-full rounded px-3 py-2 border border-black/20 bg-white text-slate-800 text-sm"
              >
                <option value="">{t("select_category")}</option>
                {Cdata?.map((n: any) => (
                  <option key={n.id} value={n.id}>
                    {n.name}
                  </option>
                ))}
              </select>
              {errors.category_id && <div className="text-xs text-red-600 mt-1">{errors.category_id.message as string}</div>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-slate-700">{t("file_department")}</label>
        {selectedInOut === "school" ? (
  <div className="mt-2 rounded px-3 py-2 bg-blue-50 text-sm text-blue-700">{t("all_departments")}</div>
) : (
  <div className="relative mt-2">
    <button
      type="button"
      onClick={() => setDropdownOpen(!isDropdownOpen)}
      className="w-full text-left rounded px-3 py-2 border border-black/20 bg-white text-slate-800 text-sm"
    >
      {selectedDepartments.length > 0
        ? selectedDepartments.map((id) => Ddata.find((d: any) => d.id === id)?.name).join(", ")
        : t("select_department")}
    </button>

    {isDropdownOpen && (
      <div className="absolute z-20 mt-2 w-full bg-white border border-black/20 rounded shadow max-h-48 overflow-y-auto">
        {/* ✅ Select All Option */}
        <div
          className={`px-3 py-2 text-sm font-semibold cursor-pointer border-b ${
            selectedDepartments.length === Ddata.length ? "bg-blue-100 text-blue-700" : ""
          }`}
          onClick={() => {
            if (selectedDepartments.length === Ddata.length) {
              // Unselect all
              setValue("department_ids", []);
            } else {
              // Select all
              const allIds = Ddata.map((dept: any) => dept.id);
              setValue("department_ids", allIds);
            }
          }}
        >
          {selectedDepartments.length === Ddata.length
            ? t("unselect_all")
            : t("select_all")}
        </div>

        {/* Individual Departments */}
        {Ddata?.map((dept: any) => (
          <div
            key={dept.id}
            className={`px-3 py-2 text-sm cursor-pointer ${
              selectedDepartments.includes(dept.id) ? "bg-blue-50" : ""
            }`}
            onClick={() => {
              const current = selectedDepartments;
              if (current.includes(dept.id))
                setValue("department_ids", current.filter((id) => id !== dept.id));
              else setValue("department_ids", [...current, dept.id]);
            }}
          >
            {dept.name}
          </div>
        ))}
      </div>
    )}
  </div>
)}

              {errors.department_ids && <div className="text-xs text-red-600 mt-1">{errors.department_ids.message as string}</div>}
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700">{t("due_date")+t("optional")}</label>
              <input
                type="datetime-local"
                {...register("duedate")}
                className="mt-2 w-full rounded px-3 py-2 border border-black/20 bg-white text-slate-800 text-sm"
              />
              {errors.duedate && <div className="text-xs text-red-600 mt-1">{errors.duedate.message as string}</div>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 items-center ">
            <div>
              <label className="text-sm font-medium text-slate-700">{t("sender")}</label>
                   <select
                {...register("sender")}
                className="mt-2 w-full rounded px-3 py-2 border border-black/20 bg-white text-slate-800 text-sm"
              >
                <option value="">Choose Sender</option>
                <option value="Dast">Dast</option>
                <option value="Ministry">Ministry</option>
                <option value="TUCU">TU/CU</option>
                <option value="General">General</option>
                <option value="Local">Local</option>
              </select>
              
              
       
              {errors.sender && <div className="text-xs text-red-600 mt-1">{errors.sender.message as string}</div>}
            </div>
              
              <div className="flex items-center justify-between mt-2">
                <label className="text-sm font-medium text-slate-700">{t("mark_as_important")}</label>
                <input {...register("important")} type="checkbox" className="scale-110 accent-blue-600" />
              </div>
   
          </div>

          <div className="flex justify-end gap-4 pt-3">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 rounded border bg-white text-blue-700 hover:bg-gray-200 text-sm">
              {t("cancel")}
            </button>
            <button type="submit" disabled={isUploading} className="px-5 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 text-sm disabled:opacity-60">
              {isUploading ? t("uploading") :  t("upload_file")}
            </button>
          </div>
        </form>

        {showAlert && (
          <CustomAlert
            message={message}
            onClose={() => {
              setShowAlert(false);
              Setmessage("");
              setOpen(false);
            }}
          />
        )}
      </div>
    </div>
  );
};

export default NewFileBox;
