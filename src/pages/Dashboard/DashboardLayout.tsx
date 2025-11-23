import React from 'react'
import { Outlet } from 'react-router-dom'
import { useBox } from '../../utils/FileContext'
import NewFileBox from '../../components/NewFileBox';

function DashboardLayout() {
const {isOpen}=useBox();
  return (
    <div>
      {isOpen && <NewFileBox/>}
      <Outlet/>
    </div>
   
  )
}

export default DashboardLayout