import { useBox } from "../utils/FileContext";
import FileBar from "../components/fileBar";
import React, { useState } from "react";
import NewFileBox from "../components/NewFileBox";
import CategoryBar from "../components/categoryBar";

const Inbox = () => {

  const [filter,setfilter] = useState("inbox")
  const {isOpen,setOpen} = useBox()
  return (
    <div>
      {isOpen && <NewFileBox />}
      <div>
        <button onClick={()=>setfilter("inbox")} className="font-semibold mt-4 text-2xl text-gray-900 flex items-center">
          INBOX
        </button>
      </div>
      {/* <FileBar  filter={filter}/> */}
      <div>
        <CategoryBar inbo={filter}/>
      </div>
    </div>
  );
};

export default Inbox;
