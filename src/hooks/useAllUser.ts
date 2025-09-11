import { useQuery } from "@tanstack/react-query";
import supabase from "../database/supabase_client";


export const useAllUser = () => {


  return useQuery({
    queryKey: ["allUser"],
    // enabled: !!currentUser?.id, // wait until user is available
    queryFn: async () => {
      const { data, error } = await supabase
        .from("users")
        .select("*")
        // .neq("id", currentUser.id); // exclude self

      if (error) alert("cant fetch all users")
      return data;
    },
  });
};
