import { createContext, useContext, useState } from "react"
import { LuLamp } from "react-icons/lu"

type BoxContextProps = {
  isOpen: boolean,
  isOutOpen:boolean,
  setOutOpen:React.Dispatch<React.SetStateAction<boolean>>,
  setOpen : React.Dispatch<React.SetStateAction<boolean>>,
  selectedDate:Date,
  setDate:React.Dispatch<React.SetStateAction<Date>>
}

export const BoxContext = createContext<BoxContextProps>({
  isOpen: false,
  isOutOpen:false,
  setOutOpen:()=>{},
  setOpen: () => {},
  selectedDate:new Date(),
setDate:()=>{}
})

export function BoxContextProvider({children}: {children: React.ReactNode}){
  const [isOpen,setOpen] = useState(false);
  const [isOutOpen,setOutOpen]=useState(false);
  const [selectedDate,setDate]=useState(new Date());
  return(
    <BoxContext.Provider value={{isOpen, setOpen,selectedDate,setDate,setOutOpen,isOutOpen}}>
    {children}
  </BoxContext.Provider>
  )
}

export function useBox() {
  const context = useContext(BoxContext);
  if (!context) {
    throw new Error("useBox must be used within a BoxContextProvider");
  }
  return context;
}
