import React, { useEffect, useRef, useState } from "react";
import { CgProfile } from "react-icons/cg";
import { LuFolderClosed } from "react-icons/lu";
import { HiOutlineOfficeBuilding } from "react-icons/hi";
import { TiTags } from "react-icons/ti";
import {
  IoSettingsOutline,
  IoLogOutOutline,
  IoPeopleOutline,
} from "react-icons/io5";
import { FaRegFileLines, FaSchool } from "react-icons/fa6";
import { FiPlus } from "react-icons/fi";
import { CiInboxIn, CiInboxOut } from "react-icons/ci";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useBox } from "../utils/FileContext";
import { logout } from "../database/Logout";
import { useTranslation } from "react-i18next";
import gsap from "gsap";
import { useCurrentUser } from "../utils/UserDetailContext";
import profileImg from "../images/user.png";
import { use } from "i18next";
type IconType = React.FC<React.SVGProps<SVGSVGElement>>;

const STORAGE_KEY = "nspu_sidebar_width";
const MIN_WIDTH = 200;
const MAX_WIDTH = 480;
const DEFAULT_WIDTH = 300;

const SideBar = () => {
  
  const { isOpen, setOpen } = useBox();
  const { t } = useTranslation();
 
  const { name, role, email, avatar_url } = useCurrentUser();
      const [avatar, setAvatar] = useState<string>(
   profileImg
    );
 useEffect(() => {
    if (avatar_url) {
      setAvatar(avatar_url);
    }}, [avatar_url]);
 
  const navigate = useNavigate();
  const location = useLocation();

  const sidebarRef = useRef<HTMLDivElement>(null);
  const navItemRefs = useRef<HTMLDivElement[]>([]);

  // adjustable width state (px)
  const [width, setWidth] = useState<number>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved
        ? Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, Number(saved)))
        : DEFAULT_WIDTH;
    } catch {
      return DEFAULT_WIDTH;
    }
  });
  const draggingRef = useRef(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const navLinks = [
    {
      icon: HiOutlineOfficeBuilding as IconType,
      label: t("dashboard"),
      path: "/dashboard",
    },
    { icon: LuFolderClosed as IconType, label: t("files"), path: "/" },
    { icon: CiInboxIn as IconType, label: t("inbox"), path: "/inbox" },
    { icon: CiInboxOut as IconType, label: t("outbox"), path: "/outbox" },
    {
      icon: FaSchool as IconType,
      label: t("school_announcements"),
      path: "/school",
    },
    { icon: TiTags as IconType, label: t("important"), path: "/tags" },
    { icon: CgProfile as IconType, label: t("profile"), path: "/setting/" },
    {
      icon: TiTags as IconType,
      label: t("categories"),
      path: "/setting/manageCategory",
    },
    {
      icon: HiOutlineOfficeBuilding as IconType,
      label: t("departments"),
      path: "/setting/manageDepartment",
    },
    {
      icon: IoPeopleOutline as IconType,
      label: t("users"),
      path: "/setting/manageUser",
    },
  ];
  let filteredLinks;
  if (role === "user") {
    filteredLinks = navLinks.filter(
      (link) =>
        !(
          role === "user" &&
          (link.path === "/dashboard" ||
            link.path === "/setting/manageCategory" ||
            link.path === "/setting/manageDepartment" ||
            link.path === "/setting/manageUser")
        )
    );
  }
  if (role == "admin") {
    filteredLinks = navLinks.filter(
      (link) =>
        !(
          link.path === "/inbox" ||
          link.path === "/outbox" ||
          link.path === "/" ||
          link.path === "/school" ||
          link.path === "/tags"
        )
    );
  }

  const addToNavRefs = (el: HTMLDivElement | null) => {
    if (el && !navItemRefs.current.includes(el)) {
      navItemRefs.current.push(el);
    }
  };

  // GSAP animation
  useEffect(() => {
    if (sidebarRef.current) {
      // Slide sidebar in
      gsap.fromTo(
        sidebarRef.current,
        { x: -300, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.5, ease: "power3.out" }
      );

      // Stagger nav items
      gsap.fromTo(
        navItemRefs.current,
        { x: -20, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.4,
          stagger: 0.08,
          delay: 0.3,
          ease: "power3.out",
        }
      );
    }
  }, []);

  // Drag handling for resizer
  useEffect(() => {
    const onMove = (e: MouseEvent | TouchEvent) => {
      if (!draggingRef.current) return;
      let clientX = 0;
      if (e instanceof TouchEvent) clientX = e.touches[0].clientX;
      else clientX = (e as MouseEvent).clientX;
      // sidebar from left, width = clientX
      const newWidth = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, clientX));
      setWidth(newWidth);
    };

    const onUp = () => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      try {
        window.localStorage.setItem(STORAGE_KEY, String(width));
      } catch {}
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };

    document.addEventListener("mousemove", onMove);
    document.addEventListener("touchmove", onMove, { passive: false });
    document.addEventListener("mouseup", onUp);
    document.addEventListener("touchend", onUp);

    return () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("touchmove", onMove);
      document.removeEventListener("mouseup", onUp);
      document.removeEventListener("touchend", onUp);
    };
  }, [width]);

  const startDrag = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    draggingRef.current = true;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  };

  const resetWidth = () => {
    setWidth(DEFAULT_WIDTH);
    try {
      window.localStorage.setItem(STORAGE_KEY, String(DEFAULT_WIDTH));
    } catch {}
  };

  return (
    <div
      ref={sidebarRef}
      className="hidden lgapp:flex bg-blue-600 h-full flex-col items-start p-4 border-r border-blue-700"
      style={{
        width: `${width}px`,
        minWidth: `${MIN_WIDTH}px`,
        maxWidth: `${MAX_WIDTH}px`,
      }}
    >
      {/* resizer - placed on the right edge of sidebar */}
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize sidebar"
        onMouseDown={startDrag}
        onTouchStart={startDrag}
        onDoubleClick={resetWidth}
        className="absolute right-0 top-0 h-full w-2 cursor-col-resize touch-none"
        style={{ transform: `translateX(50%)` }}
        title="Drag to resize (double-click to reset)"
      >
        <div className="h-full w-0.5 mx-auto bg-transparent hover:bg-blue-700/40 transition-opacity" />
      </div>

      {/* User Profile Section */}
      <div className="flex items-center gap-3 text-white mt-4 mb-8 w-full">
        <img src={avatar} alt="" className="w-12 h-12 rounded-full bg-white" />
        <div className="flex flex-col truncate">
          <span className="text-lg font-semibold text-white truncate">
            {name || "User"}
          </span>
          <span className="text-xs text-blue-100 truncate">{email || ""}</span>
        </div>
      </div>

      {/* New File (Admins Only) */}
      {role === "admin" && (
        <div
          onClick={() => setOpen(true)}
          className="bg-white border border-gray-200 rounded-lg w-full mb-6 p-3 cursor-pointer shadow-sm hover:shadow-md transition"
          ref={addToNavRefs}
        >
          <div className="flex justify-between items-center text-gray-800">
            <FaRegFileLines className="text-xl" />
            <FiPlus className="text-xl" />
          </div>
          <p className="text-gray-800 mt-2 text-sm"> {t("new_file")}</p>
        </div>
      )}

      {/* Navigation */}
      <div className="flex flex-col gap-4 w-full">
        {filteredLinks?.map(({ icon: Icon, label, path }) => {
          const isActive = location.pathname === path;
          return (
            <Link key={label} to={path}>
              <div
                className={`flex items-center gap-3 p-2 rounded-md cursor-pointer transition-colors
                  ${isActive ? "bg-blue-700 text-white" : "text-white hover:bg-blue-500/20"}`}
                ref={addToNavRefs}
              >
                <Icon
                  className={`text-xl ${isActive ? "text-white" : "text-blue-100"}`}
                />
                <span className="font-medium truncate">{label}</span>
              </div>
            </Link>
          );
        })}
        <div
          onClick={handleLogout}
          className="flex items-center gap-3 text-blue-100 hover:bg-blue-500/20 p-2 rounded-md cursor-pointer"
          ref={addToNavRefs}
        >
          <IoLogOutOutline className="text-xl text-blue-100" />
          <span className="font-medium">{t("logout")}</span>
        </div>
      </div>
    </div>
  );
};

export default SideBar;
