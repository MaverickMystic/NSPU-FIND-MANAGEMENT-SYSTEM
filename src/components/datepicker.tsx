import { useState } from "react";
import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";
import { useBox } from "../utils/FileContext";

export default function DatePicker() {

  const {selectedDate,setDate}=useBox();
 
  return (
    <div className="border border-blue-200 flex justify-center items-center  rounded-md bg-white shadow-sm">
        <DayPicker
      mode="single"
      selected={selectedDate}
      onSelect={setDate}
      defaultMonth={selectedDate}
      today={selectedDate}
      className="my-6 mx-16"
    />
    </div>
    
  );
}