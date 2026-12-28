import { useNavigate } from "react-router-dom";
import { NEW_ENTRY } from "../../constants/constantVariables";
import { PiFeatherLight } from "react-icons/pi";

const NewEntryButton = () => {
  const navigate = useNavigate();

  const handleNavigate = () => {
    navigate("/entries/new");
  };

  return (
    <div className="relative shrink-0">
      <button
        className="flex items-center justify-center gap-2 rounded-md bg-yellow-500 px-3 py-2.5 text-xs font-bold tracking-wider text-black shadow-sm transition-colors hover:bg-yellow-400 sm:px-5 sm:py-3 sm:text-base"
        onClick={handleNavigate}
      >
        <PiFeatherLight className="text-base" />
        {NEW_ENTRY}
      </button>
    </div>
  );
};

export default NewEntryButton;
