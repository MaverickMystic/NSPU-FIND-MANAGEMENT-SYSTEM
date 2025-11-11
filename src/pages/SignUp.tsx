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

  // 🕐 Background based on time (same as Login)
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour >= 6 && hour < 18) {
      setBackgroundImage(dayBg);
    } else {
      setBackgroundImage(nightBg);
    }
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
        options: {
          data: { name: data.name },
        },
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
    } catch (err) {
      setMessage("Something went wrong");
      setShowAlert(true);
    }
  };

  return (
    <div
      className="w-full h-screen bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: `url(${backgroundImage})` }}
    >
      <div className="flex justify-center items-center h-screen">
        {/* Glass Box */}
        <div className="backdrop-blur-md bg-white/30 hover:bg-white/40 border border-white/30 p-8 rounded-2xl shadow-2xl max-w-[700px] w-[90%] h-auto flex flex-col justify-between transition-all">
          {/* Title */}
          <h1 className="font-bold font-pixel text-2xl text-center tracking-wide text-black mb-4">
            NSPU
          </h1>

          {/* Form */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col flex-1 justify-center px-6 md:px-16 gap-8"
          >
            <div className="flex flex-col">
              <input
                type="text"
                placeholder="Username"
                {...register("name")}
                className="border-b-2 placeholder:text-black text-black bg-transparent focus:outline-none border-b-black focus:border-b-blue-500 py-2 transition-all"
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
                className="border-b-2 placeholder:text-black text-black bg-transparent focus:outline-none border-b-black focus:border-b-blue-500 py-2 transition-all"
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
                className="border-b-2 placeholder:text-black text-black bg-transparent focus:outline-none border-b-black focus:border-b-blue-500 py-2 transition-all"
              />
              {errors.password && (
                <span className="text-sm text-red-700 mt-1">
                  {errors.password.message as string}
                </span>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-4 bg-black text-white hover:bg-blue-600 hover:scale-[1.02] transition-all font-semibold rounded-full py-3"
            >
              {isSubmitting ? "Creating..." : "SIGN UP"}
            </button>
          </form>

          {/* Footer */}
          <div className="text-center text-black mt-4">
            Already have an account?{" "}
            <Link to="/login" className="font-bold underline hover:text-blue-600">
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
