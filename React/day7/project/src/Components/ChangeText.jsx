import { useState } from "react";

const ChangeText = () => {

  const [name, setName] = useState("React");

  return (
    <div className="bg-purple-100 min-h-screen flex justify-center items-center">

      <div className="bg-white shadow-xl rounded-xl p-10 text-center">

        <h1 className="text-4xl font-bold text-purple-700 mb-6">
          {name}
        </h1>

        <button
          onClick={() => setName("Node")}
          className="bg-purple-600 text-white px-8 py-3 rounded-lg"
        >
          Change Name
        </button>

      </div>
    </div>
  );
};

export default ChangeText;