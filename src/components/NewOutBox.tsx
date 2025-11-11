import { zodResolver } from "@hookform/resolvers/zod";
import React, { useEffect, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { MdOutlineFileUpload } from "react-icons/md";
import { newFileSchema, newFile } from "../schema/inputSchema";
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
import { useCurrentUser } from "../utils/UserDetailContext";
import { useUser } from "../hooks/useUser";


type FileRow = {
  id: string;
  name: string;
  path: string;
  filetype: string;
  category_id: string;
  department_ids?: string[]; // <-- optional array, uncomment if needed
  duedate?: string | null;
  sender: string;
  receiver: string;
  visible: boolean;
  important: boolean;
  inboxoroutbox: string;
  size: number | null;
};

// Type for insertion (omit id)
type InsertFileRow = Omit<FileRow, "id">;

const NewOutbox = () => {
  const { t } = useTranslation();
  const { isOutOpen, setOutOpen } = useBox();
   const {data:allusers,isLoading:userLoading}=useAllUser();
  const [filePath, setFilePath] = useState<string>("");
  const [filename, setFilename] = useState<string>("");
  const [filetype, setFiletype] = useState<string>("");
  const [fileBuffer, setFileBuffer] = useState<Uint8Array | null>(null);
  const [size, setSize] = useState<number | null>(null);

  const { refetch } = useFile(); // Note: ideally use refetch from parent or context

  const [isUploading, setIsUploading] = useState(false);


  const { name, role, email, department } = useCurrentUser();

  const {
    data: Cdata,
    error: Cerror,
    isLoading: CategoryLoading,
  } = useCategory();



  const [message, setMessage] = useState("");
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

  // Automatically select all departments if inboxoroutbox is 'school'

  // You can watch department_ids if you want to track them dynamically
 
  if ( !department|| CategoryLoading ||userLoading)
    return <p className="text-black flex justify-center items-center">Loading...</p>;
  if (Cerror) return <p className="text-red-500">Failed to load data</p>;

  // Choose file and read buffer
  const chooseFile = async () => {
    try {
      const path = await window.electronAPI.openFileDialog();
      const fullPath = Array.isArray(path) ? path[0] : path;

      if (!fullPath) return;
      setFilePath(fullPath);

      const name = fullPath.split(/[/\\]/).pop() || "";
      setFilename(name);

      const extension = fullPath.split(".").pop()?.toLowerCase() || "";
      setFiletype(extension);

      const fileBytes: Uint8Array = await window.electronAPI.readFile(fullPath);
      setSize(fileBytes.length);
      setFileBuffer(fileBytes);

      // Set form values
      setValue("name", name);
      setValue("size", fileBytes.length);
      setValue("path", fullPath);
      setValue("filetype", extension);
    } catch (err) {
      console.error("chooseFile error", err);
      setMessage("Failed to read file");
      setShowAlert(true);
    }
  };

  // Format filename helper function
  const formatFileName = (str: string) =>
    str
      .trim()
      .replace(/[\s\u200B-\u200D\uFEFF]/g, "_")
      .replace(/[^a-zA-Z0-9_\-\.\/]/g, "");

  // Submit handler
  const onSubmit: SubmitHandler<newFile> = async (data) => {
    setIsUploading(true);

    if (!fileBuffer) {
      setMessage("Please choose a file first");
      setShowAlert(true);
      setIsUploading(false);
      return;
    }

    try {
      const categoryName =
        Cdata?.find((c: any) => c.id === data.category_id)?.name||"uncategorized" ;

      const originalName = filename || "file";

      const uniqueName = `${categoryName}/${Date.now()}_${originalName}`;
      const realName = formatFileName(uniqueName);

      const mimeType = mime.getType(originalName) || "application/octet-stream";
      const fileBlob = new Blob([new Uint8Array(fileBuffer)], { type: mimeType });


      const dueDateValue = data.duedate === "" ? null : data.duedate;

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("userfile")
        .upload(realName, fileBlob, { upsert: true });

      if (uploadError) {
        setMessage("File Upload Failed");
        setShowAlert(true);
        setIsUploading(false);
        return;
      }

      // Insert metadata to 'files' table
      const { error: insertError, data: insertData } = await supabase
        .from("files")
        .insert<InsertFileRow>([
          {
            name: data.name,
            path: uniqueName, // Store uniqueName as path (category/date + original)
            filetype: data.filetype,
            category_id: data.category_id,
            department_ids: [department], // Uncomment if needed, and handle type in DB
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
        setMessage("Something went wrong");
        setShowAlert(true);
        setIsUploading(false);
        return;
      }

      // Refresh file list if needed
      refetch?.();

      setMessage("File uploaded successfully");

      setShowAlert(true);

      if(!userLoading && allusers){
        const admins=allusers.filter((a)=>a.role=="admin");

        const notifications=admins.map((u: any) => ({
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

      // Optionally close modal after upload
      setOutOpen(false);
    } catch (error) {
      console.error(error);
      setMessage("Unexpected error occurred");
      setShowAlert(true);
    } finally {
      setIsUploading(false);
    }
  };

  if (!isOutOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Upload new file"
        className="w-full max-w-3xl rounded-lg shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-blue-600">
          <div className="w-8">
            <img src={NSPU} alt="Logo" className="w-full" />
          </div>
          <div className="flex items-center gap-3">
            <select
              {...register("inboxoroutbox")}
              className="rounded px-3 py-2 text-sm bg-white text-blue-700"
            >
              <option value="outbox">{t("outbox_file")}</option>
              <option value="inbox">{t("inbox_file")}</option>
              <option value="school">{t("school")}</option>
            </select>
            <button
              aria-label="Close"
              onClick={() => setOutOpen(false)}
              className="text-white text-xl"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Body Form */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="bg-white px-8 py-6 grid grid-cols-1 gap-5"
        >
          {/* File Upload */}
          <div
            onClick={chooseFile}
            className="rounded-md border-2 border-dashed border-blue-200 p-6 flex flex-col items-center justify-center gap-3 cursor-pointer hover:bg-blue-50 transition min-h-[120px]"
          >
            <MdOutlineFileUpload className="text-4xl text-blue-600" />
            <div className="text-base font-medium text-slate-800">
              {filename || t("click_to_select_file")}
            </div>
            <div className="text-sm text-slate-400 break-words w-full text-center">
              {filePath}
            </div>
            <input type="hidden" {...register("path")} />
            <input type="hidden" {...register("filetype")} />
          </div>

          {/* File Name */}
          <div>
            <label className="text-sm font-medium text-slate-700">{t("file_name")}</label>
            <input
              {...register("name")}
              type="text"
              className="mt-2 w-full rounded px-3 py-2 border border-black/20 bg-white text-black text-sm"
              placeholder={t("enter_file_name")}
              onChange={(e) => setFilename(e.target.value)}
            />
            {errors.name && (
              <div className="text-xs text-red-600 mt-1">{errors.name.message as string}</div>
            )}
          </div>

          {/* Category Select */}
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
            {errors.category_id && (
              <div className="text-xs text-red-600 mt-1">{errors.category_id.message as string}</div>
            )}
          </div>

          {/* Sender */}
          <div className="mt-2 w-full rounded border-black/20 bg-white text-slate-800 text-sm hidden">
            <div>
              <label className="text-sm font-medium text-slate-700">{t("sender")}</label>
              <input
                {...register("sender")}
                type="text"
                className="mt-2 w-full rounded px-3 py-2 border border-black/20 bg-white text-black text-sm"
                placeholder={department || ""}
              />
              {errors.sender && (
                <div className="text-xs text-red-600 mt-1">{errors.sender.message as string}</div>
              )}
            </div>
          </div>

          {/* Submit & Cancel */}
          <div className="flex justify-end gap-4 pt-3">
            <button
              type="button"
              onClick={() => setOutOpen(false)}
              className="px-4 py-2 rounded border bg-white text-blue-700 hover:bg-gray-200 text-sm"
            >
              {t("cancel")}
            </button>
            <button
              type="submit"
              disabled={isUploading}
              className="px-5 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 text-sm disabled:opacity-60"
            >
              {isUploading ? t("uploading") : t("upload_file")}
            </button>
          </div>
        </form>

        {/* Alert */}
        {showAlert && (
          <CustomAlert
            message={message}
            onClose={() => {
              setShowAlert(false);
              setMessage("");
              setOutOpen(false);
            }}
          />
        )}
      </div>
    </div>
  );
};

export default NewOutbox;
