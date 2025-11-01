import { useQuery } from "@tanstack/react-query";
import supabase from "../database/supabase_client";

const fetchAllFile = async (searchText = "", searchDate = "", page = 1, limit = 10) => {
  let query = supabase
    .from("files")
    .select("*", { count: "exact" })
        .order("created_at", { ascending: false })
    .range((page - 1) * limit, page * limit - 1);

  if (searchText) {
    query = query.ilike("name", `%${searchText}%`);
  }

  if (searchDate) {
    query = query.like("duedate", `${searchDate}%`);
  }

  const { error: fetchError, data: AllData, count } = await query;

  if (fetchError) {
    throw new Error("Can't fetch all the files: " + fetchError.message);
  }

  return {
    data: AllData,
    totalPages: Math.ceil((count || 0) / limit),
  };
};

export const useFile = (searchText = "", searchDate = "", page = 1, limit = 10) => {
  return useQuery({
    queryKey: ["files", searchText, searchDate, page, limit],
    queryFn: () => fetchAllFile(searchText, searchDate, page, limit),
  });
};