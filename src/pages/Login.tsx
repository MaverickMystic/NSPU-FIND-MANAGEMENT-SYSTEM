import supabase from "../database/supabase_client";
import React, { useEffect, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { FaGoogle, FaFacebookF } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import { LoginForm, LoginSchema } from "../schema/inputSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import CustomAlert from "../components/CustomAlert";
import dayBg from "../../public/nspurealbg.jpg";
import nightBg from "../../public/nspubg.jpg";

const Login = () => {
  const [status, setStatus] = useState("");
  const [message, Setmessage] = useState("");
  const [showAlert, setShowAlert] = useState(false);
  const navigate = useNavigate();
  const [backgroundImage, setBackgroundImage] = useState(dayBg); 
  const {
    handleSubmit,
    register,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(LoginSchema),
  });
    useEffect(() => {
      const hour = new Date().getHours();

      // Day = 6AM to 6PM
      if (hour >= 6 && hour < 18) {
        setBackgroundImage(dayBg);
      } else {
        setBackgroundImage(nightBg);
      }
    }, []);
  const onSubmit: SubmitHandler<LoginForm> = async (data) => {
    setStatus("Logging into your account");

    const { error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });




    if (error) {
      setStatus("");
      Setmessage("Invalid Credentials");
      setShowAlert(true);
      return;
    }

    Setmessage("WELCOME TO OUR APP");
    setShowAlert(true);
  };

return (
  <div
    className="w-full h-screen bg-cover bg-center bg-no-repeat"
    style={{ backgroundImage: `url(${backgroundImage})` }}
  >
    <div className="flex justify-center items-start h-screen pt-8 sm:pt-12">
      {/* wholecontainer - smaller + higher */}
      <div className="backdrop-blur-sm hover:backdrop-blur-md bg-white/30 p-4 rounded-xl max-w-[450px] w-[90%] min-h-[280px] flex flex-col shadow-xl shadow-gray-400 justify-between">
        {/* header */}
        <div>
          <h1 className="font-bold font-pixel text-lg m-2">NSPU</h1>
        </div>

        <div className="w-full h-full flex-1">
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col flex-1 h-full justify-between"
          >
            {/* form inputs */}
            <div className="flex flex-col m-3 gap-4 p-2 sm:mx-12 mt-8">
              <input
                placeholder="Email"
                type="text"
                {...register("email")}
                className="border-b-2 placeholder:text-black text-right placeholder:text-left bg-transparent focus:outline-none border-b-black"
              />
              {errors.email && (
                <span className="text-sm text-red-950">
                  {errors.email.message as string}
                </span>
              )}

              <input
                placeholder="Password"
                type="password"
                {...register("password")}
                className="border-b-2 placeholder:text-black mt-4 text-right placeholder:text-left bg-transparent focus:outline-none border-b-black"
              />
              {errors.password && (
                <span className="text-sm text-red-950">
                  {errors.password.message as string}
                </span>
              )}

              {status && (
                <p className="font-light text-white text-sm">{status}</p>
              )}

              {/* forgotPw */}
              <div className="flex flex-row justify-between mt-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-5 h-5 accent-white rounded border-gray-900 focus:ring-0"
                  />
                  <span>Stay logged In</span>
                </label>
                <Link to={"/forgotPw"}>
                  <h1 className="font-bold">Forgot Password ?</h1>
                </Link>
              </div>
            </div>

            {/* footer */}
            <div className="flex flex-row justify-between mt-auto">
              <div className="ms-3 mt-5">
                <p className="flex flex-row gap-2 text-sm">
                  Dont have an account?{" "}
                  <Link to={"/signup"}>
                    <span className="font-bold">SIGN UP</span>
                  </Link>
                </p>
              </div>
              <div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-text p-4 mt-1 font-extrabold px-8 hover:bg-bg-button hover:text-black text-black"
                >
                  LOG IN
                </button>
              </div>
            </div>

            {showAlert && (
              <CustomAlert
                message={message}
                onClose={() => {
                  setShowAlert(false);
                  navigate("/");
                  Setmessage("");
                }}
              />
            )}
          </form>
        </div>
      </div>
    </div>
  </div>
);

};

export default Login;
