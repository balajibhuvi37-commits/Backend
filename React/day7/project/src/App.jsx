
import { BrowserRouter, Routes, Route } from "react-router-dom";

import ProductList from "./Components/productlist";
import SingleProduct from "./Components/singleproduct";
import Counter from "./Components/counter";
import ChangeText from "./Components/ChangeText";

const App = () => {

  return (
    <BrowserRouter>

      <Routes>

        <Route
          path="/"
          element={
            <div>
              <ProductList />
              <Counter />
              <ChangeText />
              <SingleProduct/>
            </div>
          }
        />

        <Route
          path="/product/:id"
          element={<SingleProduct />}
        />

      </Routes>

    </BrowserRouter>
  );
};

export default App;
