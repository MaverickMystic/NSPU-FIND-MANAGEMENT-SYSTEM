import { useBox } from '../../utils/FileContext';
import CategoryBar from '../../components/categoryBar';
import Nav from '../../components/Nav'
import React, { useState } from 'react'
import { TbFileSearch } from "react-icons/tb";
import NewFileBox from '../../components/NewFileBox';
import DepartmentBar from '../../components/DepartmentBar';
import { Outlet, useNavigate, useParams } from 'react-router-dom';
import { useDepartment } from '../../hooks/useDepartment';
import BlueFolder from '../../../assets/blueFolder.png'
import { BiArrowBack } from 'react-icons/bi';

const Local = () => {
  const { isOpen, setOpen } = useBox();
  const {inout}=useParams();
  const navigate=useNavigate();
  const{data:Departments,isLoading} =useDepartment();
  const handleClick = (id:string,inout:string) => {
    navigate(`/dashboard/local/${inout}/foreach/${id}`);
  }
  if(!Departments && isLoading){
    return <div>Loading...</div>;
  }
  return (
    <div>
      {isOpen && <NewFileBox />}
         <div className='flex gap-2'>
          <BiArrowBack
                onClick={() => navigate(-1)}
                className="cursor-pointer text-xl font-semibold"
              />
              <h1>Back</h1>
         </div>
       <div className='grid grid-cols-5'>
    {
  Departments?.map((dept) => (
    <div key={dept.id} className='flex items-center justify-center flex-col p-4 w-32  m-2 rounded  cursor-pointer' onClick={()=>handleClick(dept.id,inout)} >
      <img src={BlueFolder} alt="Blue Folder" />
      <h1>{dept.name}</h1>
      {/* You can add dept.name or any info here */}
    </div>
  ))
}

       </div>
      
    </div>
  )
}

export default Local