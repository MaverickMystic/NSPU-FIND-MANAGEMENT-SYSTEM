import supabase from "../database/supabase_client";
import { useQuery } from "@tanstack/react-query";
type FileFilters = {
  department?: string;
  category?: string;
  inbox?: string;
  outbox?: string;
  keyword?: string;
  searchTerm?: string;
  date?: string;
  isImportant?: boolean;
  sender?: string;
};

export const useFile = (filters:FileFilters = {}, page = 1, limit = 10) => {
  return useQuery({
    queryKey: ["files", filters, page, limit],
    queryFn: async () => {
      let query = supabase.from("files").select("*", { count: "exact" });

  if (filters.department && filters.department.trim() !== "") {
  query = query.contains("department_ids", [filters.department]);
}

      if (filters.inbox) {
        query = query.eq("inboxoroutbox", "inbox");
      }
      if (filters.outbox) {
        query = query.eq("inboxoroutbox", "outbox");
      }

      if (filters.category) {
        query = query.eq("category_id", filters.category);
      }

      if (filters.keyword && filters.keyword !== "all") {
        if (filters.keyword === "school") {
          query = query.eq("inboxoroutbox", "school");
        } else {
          query = query.or(
            `department_ids.cs.{${filters.keyword}},category_id.eq.${filters.keyword}`
          );
        }
      }

      if (filters.searchTerm) {
        query = query.ilike("name", `%${filters.searchTerm}%`);
      }

      if (filters.date) {
      
        query = query.eq("duedate", filters.date);
      }

      if (filters.isImportant) {
        query = query.eq("important", true);
      }

      if (filters.sender) {
        query = query.eq("sender", filters.sender);
      }

      const start = (page - 1) * limit;
      const end = start + limit - 1;

      const { data, count, error } = await query.range(start, end);

      if (error) throw error;

      return {
        
        data,
        totalPages: Math.ceil((count ?? 0) / limit),
      };
    },
  });
};
