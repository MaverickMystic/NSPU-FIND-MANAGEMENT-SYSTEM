import React, { useEffect, useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { SignUpForm, SignUpSchema } from "../schema/inputSchema";
import supabase from "../database/supabase_client";
import CustomAlert from "../components/CustomAlert";
import dayBg from "../../public/nspurealbg.jpg";
import nightBg from "../../public/nspubg.jpg";

const SignUp = () => {
  const [showAlert, setShowAlert] = useState(false);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");
  const [backgroundImage, setBackgroundImage] = useState(dayBg);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpForm>({ resolver: zodResolver(SignUpSchema) });

  // 🌇 Background change based on time
  useEffect(() => {
    const hour = new Date().getHours();
    setBackgroundImage(hour >= 6 && hour < 18 ? dayBg : nightBg);
  }, []);

  // 🧩 Form Submission
  const onSubmit: SubmitHandler<SignUpForm> = async (data) => {
    setStatus("Creating Account...");

    const { data: existingUserData, error: existingUserError } = await supabase
      .from("users")
      .select("id")
      .eq("email", data.email)
      .limit(1);

    if (existingUserError) {
      setMessage("Something went wrong");
      setShowAlert(true);
      return;
    }

    if (existingUserData && existingUserData.length > 0) {
      setMessage("Email is already registered");
      setShowAlert(true);
      return;
    }

    try {
      const { data: authData, error } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: { data: { name: data.name } },
      });

      if (error || !authData.user) {
        setMessage("Sign Up Failed");
        setShowAlert(true);
        return;
      }

      const { error: insertError } = await supabase.from("users").insert({
        id: authData.user.id,
        name: data.name,
        email: data.email,
      });

      if (insertError) {
        setMessage("Something went wrong");
        setShowAlert(true);
        return;
      }

      setMessage("Signup successful!");
      setShowAlert(true);
      setStatus("Account created");
    } catch {
      setMessage("Something went wrong");
      setShowAlert(true);
    }
  };

  return (
    <div
      className="w-full h-screen bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: `url(${backgroundImage})` }}
    >
      <div className="flex justify-center items-start h-screen pt-8 sm:pt-12">
        {/* Glass Box - compact + higher */}
        <div className="backdrop-blur-sm hover:backdrop-blur-md bg-white/30 p-4 rounded-xl max-w-[450px] w-[90%] min-h-[320px] flex flex-col shadow-xl shadow-gray-400 justify-between transition-all">
          {/* Header */}
          <h1 className="font-bold font-pixel text-lg text-center m-2">
            NSPU
          </h1>

          {/* Form */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-4 p-2 sm:px-10 mt-4"
          >
            <div className="flex flex-col">
              <input
                type="text"
                placeholder="Username"
                {...register("name")}
                className="border-b-2 placeholder:text-black text-black bg-transparent focus:outline-none border-b-black focus:border-b-blue-500 py-1 transition-all"
              />
              {errors.name && (
                <span className="text-sm text-red-700 mt-1">
                  {errors.name.message as string}
                </span>
              )}
            </div>

            <div className="flex flex-col">
              <input
                type="text"
                placeholder="Email"
                {...register("email")}
                className="border-b-2 placeholder:text-black text-black bg-transparent focus:outline-none border-b-black focus:border-b-blue-500 py-1 transition-all"
              />
              {errors.email && (
                <span className="text-sm text-red-700 mt-1">
                  {errors.email.message as string}
                </span>
              )}
            </div>

            <div className="flex flex-col">
              <input
                type="password"
                placeholder="Password"
                {...register("password")}
                className="border-b-2 placeholder:text-black text-black bg-transparent focus:outline-none border-b-black focus:border-b-blue-500 py-1 transition-all"
              />
              {errors.password && (
                <span className="text-sm text-red-700 mt-1">
                  {errors.password.message as string}
                </span>
              )}
            </div>

            {status && (
              <p className="font-light text-white text-sm mt-1">{status}</p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-4 bg-black text-white hover:bg-blue-600 hover:scale-[1.02] transition-all font-semibold rounded-full py-3"
            >
              {isSubmitting ? "Creating..." : "SIGN UP"}
            </button>
          </form>

          {/* Footer */}
          <div className="text-center text-black mt-3 text-sm">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-bold underline hover:text-blue-600"
            >
              LOG IN
            </Link>
          </div>

          {/* Custom Alert */}
          {showAlert && (
            <CustomAlert
              message={message}
              onClose={() => {
                setShowAlert(false);
                setMessage("");
                navigate("/login");
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default SignUp;
