import React from "react";
import { BiArrowBack } from "react-icons/bi";
import { useNavigate, useParams } from "react-router-dom";
import CategoryBar from "../../components/categoryBar";
import { useOnlyDepartment } from "../../hooks/useOnlyDepartment";

function LocalForEach() {
  const navigate = useNavigate();
   const { inout, id } = useParams(); 
   const {data,isLoading}=useOnlyDepartment([id]);
 if(isLoading){
  return <div>Loading....</div>
 }
  return (
    <div className="p-4">
      {/* HEADER */}
      <div className="flex items-center gap-2 mb-4">
        <BiArrowBack
          onClick={() => navigate(-1)}
          className="cursor-pointer text-xl font-semibold"
        />
        <h1 className="font-semibold text-lg">{data[0]?.name}</h1>
      </div>

      {/* CATEGORY BAR */}
      {/* Pass which box (inbox/outbox) you want — or leave empty */}
  {
    inout==="inbox"?  <CategoryBar department={id}  outbo="outbox"  />:<CategoryBar department={id} inbo="inbox"/>
  }
    
    </div>
  );
}

export default LocalForEach;
