import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import FileCard from "../../components/filecard";
import DatePicker from "../../components/datepicker";
// import BlueFolder from "../../../assets/bluefolder.png";  // no longer needed
import { useBox } from "../../utils/FileContext";
import { useFilesByDate } from "../../hooks/useDueToday";

// Import icons from react-icons
import { VscFolder } from "react-icons/vsc";
import { MdInbox, MdSend } from "react-icons/md";

const folders = [
  { name: "Dast", path: "dast" },
  { name: "Ministry", path: "ministry" },
  { name: "TU/CU", path: "tucu" },
  { name: "General", path: "general" },
  { name: "Local", path: "local" },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const { selectedDate } = useBox();
  const { data: dueFiles = [], isLoading } = useFilesByDate(selectedDate);

  const [selectedFolder, setSelectedFolder] = useState(null);

  const toggleFolder = (folderPath) => {
    setSelectedFolder(selectedFolder === folderPath ? null : folderPath);
  };

  const handleSubFolderClick = (folderPath, subfolder) => {
    navigate(`/dashboard/${folderPath}/${subfolder}`);
  };

  return (
    <div className="px-4 sm:px-6 py-4 space-y-6">
      {/* DASHBOARD TITLE */}
      <h1 className="text-xl sm:text-2xl font-bold text-gray-800">Dashboard</h1>

      {/* FOLDER GRID */}
      <div>
        <h2 className="text-md font-semibold mb-3 text-gray-700">Folders</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {folders.map((folder) => (
            <div key={folder.path}>
              <div
                className="flex items-center cursor-pointer group p-2 rounded"
                onClick={() => toggleFolder(folder.path)}
              >
                {/* Folder icon */}
                <VscFolder className="text-4xl text-blue-500 mr-2 transition-transform duration-200 group-hover:scale-110" />

                <div className="font-medium text-blue-500 text-sm sm:text-base group-hover:text-blue-600">
                  {folder.name}
                </div>
              </div>

              {/* Subfolders - only show if this folder is selected */}
              {selectedFolder === folder.path && (
                <div className="ml-8 mt-2 relative space-y-1">
                  {/* Vertical line */}
                  <div className="absolute -top-4 left-0 h-full border-l-2 border-blue-400"></div>

                  {/* Subfolder items */}
                  {["inbox", "outbox"].map((sub) => {
                    const Icon = sub === "inbox" ? MdInbox : MdSend;
                    return (
                      <div
                        key={sub}
                        onClick={() => handleSubFolderClick(folder.path, sub)}
                        className="flex items-center cursor-pointer text-gray-700 hover:text-blue-600 pl-6 relative"
                      >
                        {/* Horizontal line */}
                        <div className="absolute top-1/3 left-0 w-4 border-t-2 border-blue-400 -translate-y-1/2"></div>

                        <Icon className="mr-2 text-xl" />
                        {sub.charAt(0).toUpperCase() + sub.slice(1)}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* DUE TODAY SECTION */}
      <div>
        <h2 className="text-md font-semibold mb-3 text-gray-700">Due {selectedDate ? selectedDate.toISOString().split("T")[0] : "Today"} </h2>

        <div className="grid md:grid-cols-2 gap-4">
          {/* Left side: file cards */}
          <div className="flex flex-col gap-2 bg-white rounded-md shadow-sm p-2 max-h-[360px] overflow-y-auto">
            {isLoading ? (
              <p>Loading...</p>
            ) : dueFiles.length > 0 ? (
              dueFiles.map((file) => <FileCard key={file.id} file={file} />)
            ) : (
              <p className="text-gray-500 text-sm">
                {selectedDate
                  ? "No files due on this date."
                  : "Pick a date to view due files."}
              </p>
            )}
          </div>

          {/* Right side: date picker */}
          <div className="rounded-md bg-white shadow-sm flex justify-center items-center p-2">
            <DatePicker />
          </div>
        </div>
      </div>
    </div>
  );
}
