import React, { useEffect, useState } from "react";
import { FaRegUserCircle } from "react-icons/fa";
import { MdOutlineNotificationsActive } from "react-icons/md";
import { IoSearch } from "react-icons/io5";
import { Link } from "react-router-dom";
import { CiLock } from "react-icons/ci";
import { useTranslation } from "react-i18next";
import { useSearch } from "../utils/SearchContext";
import NotiBar from "./NotiBar";
import { useCurrentUser } from "../utils/UserDetailContext";
import i18n from "../i18n";
const Nav = () => {
  const { t } = useTranslation();
  const { name: username, role } = useCurrentUser();
  const [open, isOpen] = useState(false);
  const { search, setsearch } = useSearch();
  const [searchTerm, setsearchTerm] = useState(search.name);
  const name = username?.split(" ")[0];
  const [notiBar, setNotiBar] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setsearch({ ...search, name: searchTerm });
    }, 1000);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const handlesearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setsearchTerm(e.target.value);
  };
  const toggleLanguage = () => {
    const currentLang = i18n.language;
    const newLang = currentLang === "en" ? "mm" : "en";
    i18n.changeLanguage(newLang);
  }

  return (
    <div className="w-full px-4 py-4">
      <div className="max-w-screen-xl mx-auto">
        {/* <h1 className="text-center text-xl font-semibold text-blue-800 mb-3">
          DEPARTMENTAL FILE MANAGEMENT SYSTEM FOR NSPU
        </h1> */}

        <div className="flex flex-col lg:flex-row items-center gap-3">
          <div className="flex-1 min-w-0">
            <div className="relative">
              <IoSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-400" />
              <input
                type="text"
                placeholder={t("search_files")}
                value={searchTerm}
                onChange={handlesearchChange}
                className="w-full pl-10 pr-3 h-10 rounded-full bg-white text-slate-800 placeholder:text-blue-400 border border-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-200 transition"
                aria-label="Search files"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
           {/* en and myan  */}
             <button onClick={toggleLanguage} className="text-blue-600 font-bold text-md hover:bg-blue-50 transition">{t('lang')}</button>
            <button
              onClick={() => setNotiBar(!notiBar)}
              className="p-2 rounded-md hover:bg-blue-50 transition"
              aria-label="Notifications"
            >
              <MdOutlineNotificationsActive className="text-2xl text-blue-600" />
            </button>

            <Link
              to={"/setting"}
              className="p-2 rounded-md hover:bg-blue-50 transition"
              aria-label="Profile"
            >
              <FaRegUserCircle className="text-2xl text-blue-600" />
            </Link>

        
          </div>
        </div>

        {notiBar && <NotiBar onClose={() => setNotiBar(!notiBar)} />}
      </div>
    </div>
  );
};

export default Nav;
