import React, { useState } from "react";
import { useDepartment } from "../hooks/useDepartment";
import FileBar from "../components/fileBar";

const DepartmentBar: React.FC = () => {
  const { data, error, isLoading } = useDepartment();
  const [filter, setFilter] = useState<string>("all");

  if (isLoading)
    return <p className="text-slate-700 flex justify-center items-center">Loading files...</p>;
  if (error) return <p className="text-slate-700">Failed to load files</p>;

  return (
    <div className="w-full mt-2">
      <div
        role="tablist"
        aria-label="Departments"
        className="flex flex-nowrap mb-3 overflow-x-auto space-x-2 px-2 no-scrollbar py-4"
        style={{ touchAction: "pan-x" }}
      >
        <button
          onClick={() => setFilter("all")}
          aria-pressed={filter === "all"}
          className={`shrink-0 whitespace-nowrap px-4 py-2 rounded-xl text-sm font-medium transition
            ${filter === "all"
              ? "bg-blue-600 text-white shadow"
              : "bg-white text-blue-600 border border-blue-200 hover:bg-blue-50"}
          `}
        >
          View All
        </button>

        {Array.isArray(data) && data.length > 0 ? (
          data.map((dept) => {
            const idStr = String(dept.id);
            return (
              <button
                key={idStr}
                onClick={() => setFilter(idStr)}
                aria-pressed={filter === idStr}
                className={`shrink-0 whitespace-nowrap px-4 py-2 rounded-xl text-sm font-medium transition
                  ${filter === idStr
                    ? "bg-blue-600 text-white shadow"
                    : "bg-white text-blue-600 border border-blue-200 hover:bg-blue-50"}
                `}
              >
                {dept.name}
              </button>
            );
          })
        ) : (
          <p className="text-sm text-slate-500 px-2">No departments</p>
        )}
      </div>

      <FileBar filter={filter} />
    </div>
  );
};

export default DepartmentBar;
