import React from "react";
import { LuFileText } from "react-icons/lu";
import { Link } from "react-router-dom";

export default function FileCard({ file }) {
  return (
    <Link to={`/detail/${file.id}`} key={file.id}>
      <div
      key={file.id}
      className="flex bg-white  border-blue-200 items-center gap-3 border p-3 rounded-lg shadow-sm hover:shadow-md hover:bg-gray-50 transition cursor-pointer"
    >
      {/* Icon */}
      <div className="bg-blue-100 p-2 rounded-full">
        <LuFileText className="text-blue-500 text-xl" />
      </div>

      {/* Info */}
      <div className="flex flex-col">
        <p className="font-medium text-sm text-gray-800 truncate w-48">
          {file.name}
        </p>
        <span className="text-xs text-gray-500">
          Due at {new Date(file.duedate).toLocaleString().split(",")[1]}
        </span>
      </div>
    </div>
    </Link>
  
  );
}
