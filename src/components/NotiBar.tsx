import React, { useEffect, useRef, useState } from "react";
import { useNotiHistory } from "../hooks/useNotiHistory";
import { IoClose } from "react-icons/io5";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { PiFile } from "react-icons/pi";
import { useTranslation } from "react-i18next";
type NotiBarProps = {
  onClose: () => void;
};

const NotiBar = ({ onClose }: NotiBarProps) => {
  const { t } = useTranslation();
  const { data: history, isLoading, error } = useNotiHistory();
  const panelRef = useRef<HTMLDivElement>(null);
  const [selectedNoti, setSelectednoti] = useState("Today");

    const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0,0,0);
  let filteredNotifications;
   if(history){
  filteredNotifications= history.filter((n) => {
    const created = new Date(n.sent_at);
    if (selectedNoti === "Today") return created >= startOfToday;
    if (selectedNoti === "This Week") return created >= startOfWeek;
    return true;
  });
   }
 
  useEffect(() => {
    // Slide in on mount
    gsap.fromTo(
      panelRef.current,
      { x: "100%" },
      { x: "0%", duration: 0.5, ease: "power3.out" }
    );
  }, []);

  const handleClose = () => {
    // Slide out then trigger onClose
    gsap.to(panelRef.current, {
      x: "100%",
      duration: 0.4,
      ease: "power3.in",
      onComplete: onClose,
    });
  };

  return (
    <div
      ref={panelRef}
      className="fixed top-0 right-0 h-screen w-96 shadow-2xl z-50  border rounded-l-lg me-1
              "
    >
      <div className=" bg-white flex flex-col w-full h-full  rounded-l-lg">
        {/* Header */}
        <div className="flex items-center justify-between mx-3 my-3">
          <h1 className="text-blue-400 font-semibold text-lg">
            Notification Center
          </h1>
          <div
            onClick={handleClose}
            className="text-lg font-semibold text-blue-400"
          >
            <IoClose />
          </div>
        </div>
        <div className="rounded-md w-92 h-auto bg-gray-100 p-1 flex gap-1 items-center justify-between mx-3 ">
          <div
            className={`rounded-md ${selectedNoti == "Today" ? "bg-white text-black" : "bg-gray-100 text-gray-500"} text-center w-full cursor-pointer`}
            onClick={() => {
              setSelectednoti("Today");
            }}
          >
            <h1 className="font-semibold text-sm my-1">Today</h1>
          </div>
          <div
            className={`w-full rounded-md ${selectedNoti == "This Week" ? "bg-white text-black" : "bg-gray-100 text-gray-500"} text-center cursor-pointer`}
            onClick={() => {
              setSelectednoti("This Week");
            }}
          >
            <h1 className="font-semibold text-sm my-1">This Week</h1>
          </div>
          <div
            className={`w-full rounded-md ${selectedNoti == "See All" ? "bg-white text-black" : "bg-gray-100 text-gray-500"} text-center cursor-pointer`}
            onClick={() => {
              setSelectednoti("See All");
            }}
          >
            <h1 className="font-semibold text-sm my-1">See All</h1>
          </div>
        </div>
        {/* Content */}
        <div className="flex-1 overflow-y-auto ">
          {isLoading && (
            <p className="text-gray-500 text-center">{t("please_wait")}</p>
          )}
          {error && (
            <p className="text-red-500 text-center">
              Error loading notifications
            </p>
          )}
          {!isLoading && !error && history?.length === 0 && (
            <p className="text-gray-500 text-center">
              {t("no_notifications_found")}
            </p>
          )}
          {filteredNotifications
            ?.slice() // create a copy
            .sort((a, b) => b.sent_at.localeCompare(a.sent_at)) // newest first
            ?.map((item) => (
              <Link
                key={item.id}
                to={`/detail/${item.file_id}`}
                onClick={handleClose}
              >
                <div className="bg-bg-color p-3 cursor-pointer shadow-sm hover:shadow-md transition">
                <div className="flex items-center justify-end">
                                      <p className="text-xs text-gray-400 mt-1">
                    {item.sent_at.slice(8, 10) +
                      " " +
                      [
                        "Jan",
                        "Feb",
                        "Mar",
                        "Apr",
                        "May",
                        "Jun",
                        "Jul",
                        "Aug",
                        "Sep",
                        "Oct",
                        "Nov",
                        "Dec",
                      ][parseInt(item.sent_at.slice(5, 7)) - 1] +
                      ", " +
                      item.sent_at.slice(11, 16)}
                  </p>
                </div>
                  <div className="flex flex-row gap-1">
                    <PiFile className="mt-1 me-1 text-black w-10" />
                    <h3 className="font-semibold text-sm text-gray-800">{item.title}</h3>
                  </div>
                 

                </div>
              </Link>
            ))}
        </div>
      </div>
    </div>
  );
};

export default NotiBar;
