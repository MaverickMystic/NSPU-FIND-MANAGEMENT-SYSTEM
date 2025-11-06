import React, { useState } from "react";
import FileBar from "../components/fileBar";
import { useCategory } from "../hooks/useCategory";
import { useUser } from "../hooks/useUser";
import { useTranslation } from "react-i18next";
type CategoryBarProps = {
  inbo?: string;
  outbo?: string;
  sender?:string;
};

const CategoryBar: React.FC<CategoryBarProps> = ({ inbo, outbo,sender }) => {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<string>("all");
  const { data, error, isLoading } = useCategory();
  const { data: Userdata, error: UserError } = useUser();

  if (isLoading)
    return (
      <p className="text-slate-700 flex justify-center items-center">
       { t("please_wait")}
      </p>
    );
  if (error) return <p className="text-red-500">Failed to load categories</p>;
  if (UserError) console.warn("User fetch error", UserError);

  return (
    <div className="w-full mt-4">
      <div
        role="tablist"
        aria-label="Categories"
        className="flex flex-nowrap mb-3 overflow-x-auto space-x-2 px-2 no-scrollbar "
        style={{ touchAction: "pan-x" }}
      >
        <button
          onClick={() => setFilter("all")}
          aria-pressed={filter === "all"}
          className={`shrink-0 whitespace-nowrap px-4 py-2 rounded-xl text-sm font-medium transition
            ${
              filter === "all"
                ? "bg-blue-600 text-white shadow"
                : "bg-white text-blue-600 border border-blue-200 hover:bg-blue-50"
            }
          `}
        >
      {   t("view_all")}
        </button>

        {Array.isArray(data) && data.length > 0 ? (
          data.map((cat) => {
            const idStr = String(cat.id);
            const selected = filter === idStr;
            return (
              <button
                key={idStr}
                onClick={() => setFilter(idStr)}
                aria-pressed={selected}
                className={`shrink-0 whitespace-nowrap px-4 py-2 rounded-xl text-sm font-medium transition
                  ${
                    selected
                      ? "bg-blue-600 text-white shadow"
                      : "bg-white text-blue-600 border border-blue-200 hover:bg-blue-50"
                  }
                `}
              >
                {cat.name}
              </button>
            );
          })
        ) : (
          <p className="text-sm text-slate-500 px-2">No categories</p>
        )}
      </div>

      <FileBar
        filter={filter}
        inbox={inbo}
        outbox={outbo}
        category={Userdata?.category_id}
       department={Userdata?.role === "admin" ? undefined : Userdata?.department_id}
        sender={sender}
      />
    </div>
  );
};

export default CategoryBar;
