import { useBox } from "../utils/FileContext";
import FileBar from "../components/fileBar";
import React, { useState } from "react";
import NewFileBox from "../components/NewFileBox";
import { FaEdit } from "react-icons/fa";
import CategoryBar from "../components/categoryBar";

import { useCurrentUser } from "../utils/UserDetailContext";
import NewOutbox from "../components/NewOutBox";

const OutBox = () => {
  const [filter, setfilter] = useState("outbox");
  const { isOutOpen, setOutOpen } = useBox();
  const { name, role, email , department} = useCurrentUser();
  //const [open, setisOpen] = useState(false);
  return (
    <div>
      {isOutOpen && <NewFileBox />}
      <div className="flex flex-row justify-between">
        <div>
          <button
            onClick={() => setfilter("outbox")}
            className="font-semibold mt-4 text-2xl text-gray-900 flex items-center"
          >
            Outbox
          </button>
        </div>
        <div className="flex flex-row gap-2 mt-4 text-white p-2 m-1 rounded-md border bg-blue-600"  onClick={() => setOutOpen(true)}>
          <p className="font-semibold text-white">Add Outbox File</p><FaEdit
    
            className=" cursor-pointer text-2xl font-light"
          />
        </div>
      </div>

      <div>
        <CategoryBar outbo={"outbox"} />
      </div>

      <div>
      
          <NewOutbox
          // fileId={fileData.id}
          // file={fileData}
          //onClose={async () => (await refetch(), setOpen(false))}
          />
   
      </div>
    </div>
  );
};

export default OutBox;