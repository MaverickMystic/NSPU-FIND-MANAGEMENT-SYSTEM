import { useDepartment } from "../hooks/useDepartment";
import CategoryBar from "../components/categoryBar";
import FileBar from "../components/fileBar";
import React, { useState } from "react";
import DepartmentBar from "../components/DepartmentBar";

import NewFileBox from "../components/NewFileBox";
import { useBox } from "../utils/FileContext";
import { useCurrentUser } from "../utils/UserDetailContext";

const Department = () => {
  const {department:DEPID}=useCurrentUser()
    const { data: Ddata, error: Derror } = useDepartment();
   const department = Ddata?.find((d) => {
    return d.id ===  DEPID;
  });
  const departmentName = department?.name || "";

  const {isOpen,setOpen} = useBox()
  return (
    <div>
      {isOpen && <NewFileBox />}
      <div>
        {
          DEPID ? (
            <h1 className="font-semibold mt-2 text-2xl text-gray-900 flex items-center">
          All Files of {departmentName} Department
        </h1>
          ) : (
            <h1 className="font-semibold mt-2 text-2xl text-gray-900 flex items-center">
          
        </h1>
          )
        }
      </div>
      <div>
        <CategoryBar/>
      </div>
    </div>
  );
};

export default Department;
