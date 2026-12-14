import { useState, useContext } from "react";
import { useForm } from "react-hook-form";
import Logo from "../assets/Logo/Logo.svg";
import { loginUser } from "../utils/apiService";
import AuthContext from "../context/AuthContext";
import Button from "../components/Button";
import { Link } from "react-router-dom";

// Public demo account, created by backend/src/scripts/seed.js
const DEMO_EMAIL = import.meta.env.VITE_DEMO_EMAIL || "demo@frontrow.demo";
const DEMO_PASSWORD = import.meta.env.VITE_DEMO_PASSWORD || "FrontRowDemo2026";

const LoginPage = () => {
  const [loginError, setLoginError] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();
  const { login } = useContext(AuthContext);

  const onSubmit = async (data) => {
    try {
      setLoginError("");
      const response = await loginUser(data);
      login(response.token, rememberMe);
    } catch (error) {
      setLoginError(error.message || "Invalid email or password");
      console.error("Login failed:", error.message);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center px-6 py-12 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-sm">
        <img
          className="mx-auto h-24"
          src={Logo}
          alt="Front Row"
        />
        <h2 className="mt-2 text-center text-2xl/9 font-bold tracking-tight text-paper">
          Front Row
        </h2>
      </div>

      <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
        <div className="mb-8 rounded-md border border-velvet-600 bg-velvet-800 p-4 text-sm text-gray-200">
          <p className="font-semibold text-paper">Just looking around?</p>
          <p className="mt-1">
            Use the demo account: <span className="font-mono">{DEMO_EMAIL}</span>{" "}
            / <span className="font-mono">{DEMO_PASSWORD}</span>
          </p>
          <button
            type="button"
            onClick={() => onSubmit({ email: DEMO_EMAIL, password: DEMO_PASSWORD })}
            className="mt-3 w-full rounded-md bg-secondary px-3 py-1.5 font-semibold text-velvet-900 hover:opacity-90"
          >
            Log in as demo user
          </button>
        </div>

        <form
          className="space-y-6"
          method="POST"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          <div>
            <label
              htmlFor="email"
              className="block text-sm/6 font-medium text-paper"
            >
              Email
            </label>
            <div className="mt-2">
              <input
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Invalid email address",
                  },
                })}
                type="email"
                name="email"
                id="email"
                autoComplete="email"
                className="field"
              />
              {errors.email && (
                <p className="text-rose-400 text-sm mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm/6 font-medium text-paper"
            >
              Password
            </label>
            <div className="mt-2">
              <input
                {...register("password", {
                  required: "Password is required",
                })}
                type="password"
                name="password"
                id="password"
                autoComplete="current-password"
                className="field"
              />
              {errors.password && (
                <p className="text-rose-400 text-sm mt-1">
                  {errors.password.message}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center">
            <input
              id="rememberMe"
              type="checkbox"
              className="w-4 h-4 appearance-none checked:bg-red-600 text-rose-400 bg-gray-100 border-gray-300 rounded-sm focus:ring-amber-400 dark:focus:ring-red-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <label
              htmlFor="rememberMe"
              className="ml-2 block text-sm text-paper"
            >
              Remember me
            </label>
          </div>

          {loginError && (
            <div className="text-rose-400 text-sm mt-1">{loginError}</div>
          )}

          <div>
            <Button
              type="submit"
              text="Sign in"
              customStyles="w-full justify-center px-3 py-1.5 text-sm/6 font-semibold shadow-xs hover:bg-red-500 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
            />
          </div>
        </form>

        <p className="mt-10 text-center text-sm/6 text-paper/50">
          Don&apos;t have an account?
          <Link
            to="/register"
            className="font-semibold text-amber-400 hover:text-amber-300"
          >
            {" "}
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
