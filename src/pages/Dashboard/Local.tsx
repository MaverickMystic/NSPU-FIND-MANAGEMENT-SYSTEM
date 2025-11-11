import { useBox } from '../../utils/FileContext';
import CategoryBar from '../../components/categoryBar';
import Nav from '../../components/Nav'
import React, { useState } from 'react'
import { TbFileSearch } from "react-icons/tb";
import NewFileBox from '../../components/NewFileBox';
import DepartmentBar from '../../components/DepartmentBar';
import { useParams } from 'react-router-dom';

const Local = () => {
  const { isOpen, setOpen } = useBox();
  const {inout}=useParams();
  return (
    <div>
      {isOpen && <NewFileBox />}
      <div className=''>
        <h1 className='font-semibold mt-2 text-2xl text-gray-900 flex items-center'>Local</h1>

      </div>
      <div>
        <DepartmentBar/>
      </div>

    </div>
  )
}

export default Local