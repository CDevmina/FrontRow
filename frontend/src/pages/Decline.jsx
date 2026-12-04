import { useNavigate, useLocation } from "react-router-dom";

function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const error = location.state?.error || "An unknown error occurred";

  const handleTryAgain = () => {
    navigate("/booking");
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-velvet-950">
      <div className="text-center text-paper max-w-2xl px-4">
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 bg-red-700 text-red-100 rounded-full flex items-center justify-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-8 h-8"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </div>
        </div>
        <h1 className="text-4xl font-bold text-paper mb-4">PAYMENT DECLINED</h1>
        <div className="bg-red-900/30 border border-rose-500 rounded-lg p-4 mb-6">
          <p className="text-lg text-red-200">{error}</p>
        </div>
        <button
          onClick={handleTryAgain}
          className="mt-8 px-6 py-3 bg-amber-400 text-velvet-900 rounded-md hover:bg-amber-300 transition-colors duration-300"
        >
          Try Again
        </button>
        <p className="text-base text-paper/60 mt-6">
          Need help? Contact Front Row on
          <span className="font-medium text-gray-100">
            {" "}
            011 234 5678{" "}
          </span>
        </p>
      </div>
    </div>
  );
}

export default App;
