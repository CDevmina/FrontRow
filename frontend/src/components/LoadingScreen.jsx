import { ClipLoader } from "react-spinners";

const LoadingScreen = () => {
  return (
    <div className="flex items-center justify-center h-[70vh]">
      <ClipLoader color="#f5b841" size={56} />
    </div>
  );
};

export default LoadingScreen;
