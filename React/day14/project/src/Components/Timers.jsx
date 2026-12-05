
import React, { useState, useEffect } from "react";

function Timers() {

  const [seconds, setSeconds] = useState(0);

  useEffect(function () {

    const timer = setInterval(function () {

      setSeconds(function (previous) {
        return previous + 1;
      });

    }, 1000);

    // Cleanup
    return function () {
      clearInterval(timer);
    };

  }, []);

  return (
    <div className="min-h-screen bg-blue-100 flex justify-center items-center">

      <div className="bg-white p-10 rounded-xl shadow-lg text-center">

        <h1 className="text-3xl font-bold mb-5">
          Timer
        </h1>

        <h2 className="text-5xl font-bold text-blue-600">
          {seconds}
        </h2>

        <p className="text-gray-500 mt-3">
          Seconds
        </p>

      </div>

    </div>
  );
}

export default Timers;
