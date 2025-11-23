import React, { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import SideBar from "../components/SideBar";
import Nav from "../components/Nav";
import { useTranslation } from "react-i18next";
import supabase from "../database/supabase_client";
import { useCurrentUser } from "../utils/UserDetailContext";

const Main = () => {
  const {id}=useCurrentUser();
  const [remainder, setRemainder] = useState<any>([]);

  const { t } = useTranslation();

  useEffect(() => {
    if (id) {
      const generalnoti = async () => {
        const remainderList = await fetchReminders();
        await checkNotification(remainderList);
      };
      const newfilenoti=async()=>{
        const remainderList=await fetchReminders();
        await checkNewFileNoti(remainderList);
      }
      const fetchReminders = async () => {
        const { data: data_reminder, error } = await supabase
          .from("notifications")
          .select(
            `id,one_day,two_day,three_day,four_day,five_day,due,newfile,files(duedate,name,id)`
          )
          .eq("user_id", id);
        if (error) {
          console.log("Error fetching remainder", error);
          return [];
        }
        setRemainder(data_reminder || []);
        return data_reminder || [];
      };
      const checkNewFileNoti=async(remainderList:any)=>{
      for(const remainder of remainderList){
           const file = remainder.files;  
        if(remainder.newfile){
          if(window.electronAPI?.notify){
            await window.electronAPI.notify({
              title:"New File added",
              body:`${file.name +t("is_added_to_your_department")}`
            })
          }

        //update the newfile to false in notifications table
        
        const { error } = await supabase
                .from("notifications")
                .update({ newfile: false })
                .eq("id", remainder.id);
              if (error) {
                alert("something went wrong with noti");
                console.log("error", error);
              }
              else{
                const { error: history_error } = await supabase
                .from("notification_history")
                .insert({
                  user_id: id,
                  file_id: file.id,
                  title: `${file.name} (New File added)`,
                  body: `${file.name + t("is_added_to_your_department")} `,
                });
              }
        }
      }
      }

      const checkNotification = async (remainderList: any[]) => {
        const now = Date.now();
        for (const remainder of remainderList) {
          const file = remainder.files;
          if (!file.duedate) continue;
          const deadlineStr = file.duedate;
          const deadlineLocal = deadlineStr.split("+")[0];
          const deadlineDate = new Date(deadlineLocal);
          const now = new Date();
          const hourLeft =
            (deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60);
          console.log("hourleft", hourLeft);

          if (hourLeft > 0) {
            if (hourLeft <= 24 && !remainder.one_day) {
              if (window.electronAPI?.notify) {
          
                await window.electronAPI.notify({
                  title: "1 day left",
                  body: `${file.name + t("is_about_to_due_in_less_than_1_day")} `,
                });
              }
              const { error } = await supabase
                .from("notifications")
                .update({ one_day: true })
                .eq("id", remainder.id);
              if (error) {
                alert("something went wrong with noti");
                console.log("error", error);
              }
              const { error: history_error } = await supabase
                .from("notification_history")
                .insert({
                  user_id:id,
                  file_id: file.id,
                  title: `${file.name} (1 day left)`,
                  body: `${file.name+t("is_about_to_due_in_less_than_1_day")} `,
                });
              if (history_error) {
                console.log("Fialed to add history");
              }

              
            } else if (
              hourLeft <= 48 &&
              !remainder.two_day &&
              !remainder.one_day
            ) {
              if (window.electronAPI?.notify) {
                await window.electronAPI.notify({
                  title: "2 days left",
                  body: `${file.name}will be due in 2 days`,
                });
              }
              await supabase
                .from("notifications")
                .update({ two_day: true })
                .eq("id", remainder.id);
              const { error: history_error } = await supabase
                .from("notification_history")
                .insert({
                  user_id: id,
                  file_id: file.id,
                  title: `${file.name} (2 days left)`,
                  body: `${file.name} is about to due in less than 2 days`,
                });
              if (history_error) {
                console.log("Fialed to add history");
              }
            } else if (
              hourLeft <= 72 &&
              !remainder.three_day &&
              !remainder.two_day &&
              !remainder.one_day
            ) {
              if (window.electronAPI?.notify) {
                await window.electronAPI.notify({
                  title: "3 days left",
                  body: `${file.name}will be due in 3 days`,
                });
              }
              await supabase
                .from("notifications")
                .update({ three_day: true })
                .eq("id", remainder.id);
              const { error: history_error } = await supabase
                .from("notification_history")
                .insert({
                  user_id: id,
                  file_id: file.id,
                  title: `${file.name} (3 days left)`,
                  body: `${file.name} is about to due in less than 3 days`,
                });
              if (history_error) {
                console.log("Fialed to add history");
              }
            } else if (
              hourLeft <= 96 &&
              !remainder.four_day &&
              !remainder.three_day &&
              !remainder.two_day &&
              !remainder.one_day
            ) {
              if (window.electronAPI?.notify) {
                await window.electronAPI.notify({
                  title: "4 days left",
                  body: `${file.name}will be due in 4 days`,
                });
              }
              await supabase
                .from("notifications")
                .update({ four_day: true })
                .eq("id", remainder.id);
              const { error: history_error } = await supabase
                .from("notification_history")
                .insert({
                  user_id: id,
                  file_id: file.id,
                  title: `${file.name} (4 days left)`,
                  body: `${file.name} is about to due in less than 4 days`,
                });
              if (history_error) {
                console.log("Fialed to add history");
              }
            } else if (
              hourLeft <= 120 &&
              !remainder.five_day &&
              !remainder.four_day &&
              !remainder.three_day &&
              !remainder.two_day &&
              !remainder.one_day
            ) {
              if (window.electronAPI?.notify) {
                await window.electronAPI.notify({
                  title: "5 days left",
                  body: `${file.name}will be due in 5 days`,
                });
              }
              await supabase
                .from("notifications")
                .update({ five_day: true })
                .eq("id", remainder.id);
              const { error: history_error } = await supabase
                .from("notification_history")
                .insert({
                  user_id:id,
                  file_id: file.id,
                  title: `${file.name} (5 days left)`,
                  body: `${file.name} is about to due in less than 5 days`,
                });
              if (history_error) {
                console.log("Fialed to add history");
              }
            }
          } else {
            if (!remainder.due) {
              if (window.electronAPI?.notify) {
                await window.electronAPI.notify({
                  title: `${file.name}`,
                  body: `${file.name} is already due`,
                });
                const { error: history_error } = await supabase
                  .from("notification_history")
                  .insert({
                    user_id: id,
                    file_id: file.id,
                    title: `${file.name} `,
                    body: `${file.name} is already due`,
                  });
                if (history_error) {
                  alert("hiiiiii");
                  console.log("error", history_error);
                }
                const { error: delete_error } = await supabase
                  .from("notifications")
                  .delete()
                  .eq("file_id", file.id);
              }
            }
          }
        }
      };
      newfilenoti();
      const newfileInterval=setInterval(newfilenoti,1000*10);
     
      generalnoti();
      const fetchInterval = setInterval(generalnoti, 1000 * 10);
      return () =>{
clearInterval(fetchInterval);
clearInterval(newfileInterval);
      } 
    }
  }, [id]);

 const location=useLocation();
  return (
    <div id="root" className="flex h-screen w-full overflow-hidden">
      {/* Sidebar */}
      <SideBar />

      {/* Main Content */}
      <div className="flex-1 bg-white overflow-auto no-scrollbar p-4">
        {(location.pathname!=="/dashboard" && location.pathname!=="/setting/" && location.pathname !=="/setting/manageCategory" && location.pathname!=="/setting/manageDepartment" && location.pathname!=="/setting/manageUser" && location.pathname!=="/dashboard/local/inbox" && location.pathname!=="/dashboard/local/outbox") && <Nav/>}
        <Outlet />
      </div>
    </div>
  );
};

export default Main;
