import supabase from "../database/supabase_client";
import { useQuery } from "@tanstack/react-query";
const FetchFilesByDate = async (selectedDate) => {
  if (!selectedDate) return [];

  // Create date boundaries
  const start = new Date(selectedDate);
  start.setHours(0, 0, 0, 0);

  const end = new Date(selectedDate);
  end.setHours(23, 59, 59, 999);
  const startUTC = new Date(start.getTime() - start.getTimezoneOffset() * 60000);
  const endUTC = new Date(end.getTime() - end.getTimezoneOffset() * 60000);

  const { data, error } = await supabase
    .from("files")
    .select("*")
 .gte("duedate", startUTC.toISOString())
.lt("duedate", endUTC.toISOString())
    .order("created_at", { ascending: false });

  if (error) throw new Error("Error fetching files: " + error.message);

  return data;
};


export const useFilesByDate=(selected)=>{
  return useQuery({
    queryKey:["files-by-date",selected],
    queryFn:()=>FetchFilesByDate(selected),
    enabled:!!selected,
  })
}