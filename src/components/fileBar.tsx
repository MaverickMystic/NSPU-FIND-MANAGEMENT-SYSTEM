import supabase from "../database/supabase_client";
import { useFile } from "../hooks/useFile";
import React, { useEffect, useState, useRef } from "react";
import { PiFile } from "react-icons/pi";
import { RiStarFill } from "react-icons/ri";
import {
  MdDeleteOutline,
  MdCancel,
  MdCheckCircle,
  MdDownloadForOffline,
  MdChevronLeft,
  MdChevronRight,
} from "react-icons/md";
import { useSearch } from "../utils/SearchContext";
import CustomAlert from "./CustomAlert";
import SkeletonItem from "./SkeletonLoader";
import { Link } from "react-router-dom";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useUser } from "../hooks/useUser";
import { useTranslation } from "react-i18next";
gsap.registerPlugin(ScrollTrigger);

type fileBarProps = {
  id: string;
  name: string;
  path: string;
  size: number;
  duedate: string;
  status: boolean;
  important: boolean;
  filetype: string;
  visible: boolean;
  category_id: string;
  sender: string;
  receiver: string;
  department_ids: string;
  inboxoroutbox: "inbox" | "outbox";
};

type filterProps = {
  filter?: string;
  isImportant?: boolean;
  isHidden?: boolean;
  department?: string;
  category?: string;
  inbox?: string;
  outbox?: string;
};

const FileBar = ({
  filter,
  isImportant,
  isHidden,
  department,
  category,
  inbox,
  outbox,
}: filterProps) => {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const { search } = useSearch();
  const { data: user } = useUser();
  const searchTerm = search.name.toLowerCase();
  const [date, setDate] = useState("");
  const [done, setDone] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [noti, setNoti] = useState(false);
  const [message, Setmessage] = useState("");
  const [showAlert, setShowAlert] = useState(false);

  const { data: AllFiles, isLoading, error, refetch } = useFile(searchTerm, date, page, limit);
  let filteredFiles = [];

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!AllFiles?.data) return;

    const elements = containerRef.current?.querySelectorAll(".file-item");
    if (!elements) return;

    gsap.fromTo(
      elements,
      { y: 50, opacity: 0.3 },
      {
        y: 0,
        opacity: 1,
        duration: 0.2,
        stagger: 0.05,
        ease: "power3.out",
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top bottom",
          toggleActions: "play none none none",
        },
      }
    );
  }, [AllFiles]);

  if (isLoading) {
    return (
      <div>
        {[...Array(4)]?.map((_, i) => (
          <SkeletonItem key={i} />
        ))}
      </div>
    );
  }

  if (error) return <p className="text-red-500">Failed to load files</p>;

  const keyword = filter?.toLowerCase();
  if (!user?.department_id) {
    return <p className="text-center text-gray-500 mt-10">No files available</p>;
  }

  filteredFiles = AllFiles?.data?.filter((f) => {
    if (department && !f.department_ids?.includes(department)) return false;
    if (inbox === "inbox" && f.inboxoroutbox !== "inbox") return false;
    if (outbox === "outbox" && f.inboxoroutbox !== "outbox") return false;
    if (category && !f.department_ids?.includes(category)) return false;
    return true;
  })
    .filter((f) => {
      if (!keyword || keyword === "all") return true;
      if (keyword === "school") return f.inboxoroutbox === "school";
      return f.department_ids?.includes(keyword) || f.category_id === keyword;
    })
    .filter((f) => !searchTerm || f.name.toLowerCase().includes(searchTerm))
    .filter((f) => !date || f.duedate?.split("T")[0] === date)
    .filter((f) => !isImportant || f.important)
    .filter((f) => (isHidden ? f.visible === false : f.visible === true));

  const handleDownload = async (path: string) => {
    const { data, error } = await supabase.storage
      .from("userfile")
      .createSignedUrl(path, 120);
    if (error) {
      console.error("Download error:", error);
      alert("Failed to get file URL: " + error.message);
      return;
    }

    if (data?.signedUrl) {
      window.open(data.signedUrl, "_blank");
    }
  };

  const handleDelete = async (id: string, path: string) => {
    const { error: bucketError } = await supabase.storage
      .from("userfile")
      .remove([path]);
    if (bucketError) {
      Setmessage("Something went wrong on file deleting");
      setShowAlert(true);
      console.error(bucketError);
      return;
    }

    const { error: fileError } = await supabase
      .from("files")
      .delete()
      .eq("id", id);
    if (fileError) {
      Setmessage("Something went wrong on file deleting");
      setShowAlert(true);
      console.error(fileError);
      return;
    }

    Setmessage("File deleted successfully");
    setShowAlert(true);
    refetch();
  };

  const handleImportant = async (id: string, curr: boolean) => {
    try {
      const { error: importantError } = await supabase
        .from("files")
        .update({ important: !curr })
        .eq("id", id)
        .select();
      if (importantError) {
        Setmessage("Error updating");
        setShowAlert(true);
        return;
      }
    } catch (error) {
      Setmessage("Something went wrong");
      setShowAlert(true);
      return;
    }
    refetch();
  };

  const handleStatus = async (id: string, curr: boolean) => {
    try {
      setDone(true);
      const { error: statusError } = await supabase
        .from("files")
        .update({ status: !curr })
        .eq("id", id);
      if (statusError) {
        Setmessage("Error updating");
        setShowAlert(true);
        return;
      }
      refetch();
    } catch (error) {
      Setmessage("Something went wrong on file deleting");
      setShowAlert(true);
      return;
    }
    setDone(false);
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDate(e.target.value);
    setPage(1); // Reset to first page when date changes
  };

  const handleNoti = async (id: any, userId: any) => {
    console.log(id, userId, noti);
  };

  const totalPages = AllFiles?.totalPages || 1;

  return (
    <div>
      {/* Search bar */}
      <div className="flex flex-row justify-end gap-2 mb-2 items-center">
        <h1 className="font-semibold text-sm flex items-center text-gray-700">
          {t("search_by_date")} -
        </h1>
        <input
          onChange={handleDateChange}
          type="date"
          className="bg-gray-100 text-gray-700 rounded-md p-1 border border-gray-200"
        />
      </div>

      {/* File list */}
      <div ref={containerRef} className="mt-2">
        {filteredFiles?.length === 0 ? (
          <h1 className="text-gray-600 text-center mt-10">No results found</h1>
        ) : (
          filteredFiles?.map((n: fileBarProps) => (
            <Link key={n.id} to={`/detail/${n.id}`}>
              <div className="file-item group relative flex flex-row justify-between items-center m-2 p-2 rounded-md border border-gray-200 hover:bg-gray-50 transition min-h-[52px]">
                {/* Left: file icon + name */}
                <div className="flex items-center gap-2">
                  <PiFile className="text-gray-700 text-base" />
                  <h1 className="text-gray-800 font-medium text-sm truncate max-w-xs">{n.name}</h1>
                  <RiStarFill
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleImportant(n.id, !!n.important);
                    }}
                    className={`ms-2 cursor-pointer text-base ${
                      n.important ? "text-yellow-400" : "text-gray-400"
                    }`}
                  />
                </div>

                {/* Right: actions (overlayed to avoid layout shift) */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500 transition-opacity duration-150 opacity-100 group-hover:opacity-0">
                    Due: {n.duedate ? n.duedate.split("T")[0] : "None"}
                  </span>
                </div>

                {/* Hover actions (absolute, overlay) */}
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none group-hover:pointer-events-auto">
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleDownload(n.path);
                    }}
                    className="flex items-center justify-center p-1.5 rounded-full bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition"
                  >
                    <MdDownloadForOffline className="text-sm" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleStatus(n.id, n.status);
                    }}
                    className={`flex items-center justify-center p-1.5 rounded-full text-white shadow-sm transition ${
                      n.status ? "bg-green-600 hover:bg-green-700" : "bg-red-400 text-gray-700 hover:bg-gray-300"
                    }`}
                  >
                    {n.status ? (
                      <MdCheckCircle className="text-sm" />
                    ) : (
                      <MdCancel className="text-sm" />
                    )}
                  </button>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleDelete(n.id, n.path);
                    }}
                    className="flex items-center justify-center p-1.5 rounded-full bg-red-600 text-white hover:bg-red-700 shadow-sm transition"
                  >
                    <MdDeleteOutline className="text-sm" />
                  </button>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>

      {/* Pagination Controls */}
      <div className="flex justify-between items-center mt-4">
        <div className="text-sm text-gray-600">
          Page {page} of {totalPages}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
            disabled={page === 1}
            className="flex items-center justify-center p-2 rounded-full bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 transition"
          >
            <MdChevronLeft className="text-sm" />
          </button>
          <button
            onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
            disabled={page === totalPages}
            className="flex items-center justify-center p-2 rounded-full bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 transition"
          >
            <MdChevronRight className="text-sm" />
          </button>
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

export default FileBar;