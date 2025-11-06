import React from "react";
import { useNavigate } from "react-router-dom";
import FileCard from "../../components/filecard";
import DatePicker from "../../components/datepicker";
import BlueFolder from "../../../assets/bluefolder.png";
import { useBox } from "../../utils/FileContext";
import { useFilesByDate } from "../../hooks/useDueToday";

const folders = [
  { name: "Dast", path: "dast", png: BlueFolder },
  { name: "Ministry", path: "ministry", png: BlueFolder },
  { name: "TU/CU", path: "tucu", png: BlueFolder },
  { name: "General", path: "general", png: BlueFolder },
  { name: "Local", path: "local", png: BlueFolder },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const {selectedDate}=useBox();
  const {data:dueFiles=[],isLoading}=useFilesByDate(selectedDate);
  return (
 <div className="px-4 sm:px-6 py-4 space-y-6">
  {/* DASHBOARD TITLE */}
  <h1 className="text-xl sm:text-2xl font-bold text-gray-800">
    Dashboard
  </h1>

  {/* FOLDER GRID */}
  <div>
    <h2 className="text-md font-semibold mb-3 text-gray-700">Folders</h2>
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {folders.map((folder) => (
        <div
          key={folder.path}
          className="flex flex-col items-center cursor-pointer group"
          onClick={() => navigate(`/dashboard/${folder.path}`)}
        >
          <img
            src={folder.png}
            alt={folder.name}
            className="w-20 sm:w-24 transition-transform duration-200 group-hover:scale-105"
          />
          <div className="mt-1 font-medium text-blue-500 text-sm sm:text-base group-hover:text-blue-600">
            {folder.name}
          </div>
        </div>
      ))}
    </div>
  </div>

  {/* DUE TODAY SECTION */}
  <div>
    <h2 className="text-md font-semibold mb-3 text-gray-700">
      Due Today
    </h2>
   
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
