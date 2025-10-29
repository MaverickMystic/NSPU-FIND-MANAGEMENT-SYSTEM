import { useUser } from '../hooks/useUser'
import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
const NavBar = () => {
     const { t } = useTranslation();
    const [activeTab,setActiveTab] = useState("Profile")
    const {data,isLoading} = useUser()

    const alltabs = [
              { label: t("profile") ,path: "/setting"},
              { label: t("manage_categories") ,path: "manageCategory"},
              { label: t("manage_departments") ,path: "manageDepartment"},
              { label: t("manage_users") ,path: "manageUser"},
            ]
    if (isLoading) return null;

    const tabs = data.role==="admin" ? alltabs : alltabs.filter((tab)=> tab.label ==="Profile")

  return (
    <div className='mb-5'>
        <h1 className='m-5 ms-0 font-extrabold text-3xl'>{t("settings")}</h1>
        <div className='flex flex-row justify-start items-start mt-5 w-full'>
            {
                tabs?.map((tab)=> (
                    <Link key={tab.label} to={tab.path}>
                    <button  onClick={()=>setActiveTab(tab.label)} className={` p-2 text-sm font-light w-full ${activeTab===tab.label ? "border-b-2 border-gray-800 font-semibold" : "hover:border-b-2 hover:border-gray-400" }`}>
                        {tab.label}
                    </button>
                    </Link>
                ))
            }
        </div>
    </div>
  )
}

export default NavBar