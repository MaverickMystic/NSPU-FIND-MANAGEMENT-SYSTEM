import React from "react";
import { BiArrowBack } from "react-icons/bi";
import { useNavigate, useParams } from "react-router-dom";
import CategoryBar from "../../components/categoryBar";

function TUCU() {
  const navigate = useNavigate();
  const {inout}=useParams();
  return (
    <div className="p-4">
      {/* HEADER */}
      <div className="flex items-center gap-2 mb-4">
        <BiArrowBack
          onClick={() => navigate(-1)}
          className="cursor-pointer text-xl font-semibold"
        />
        <h1 className="font-semibold text-lg">TUCU</h1>
      </div>

      {/* CATEGORY BAR */}

         {
    inout==="inbox"?  <CategoryBar  sender="TUCU" inbo="inbox"/>:<CategoryBar sender="TUCU" outbo="outbox"/>
  }
    </div>
  );
}

export default TUCU;
