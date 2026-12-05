
import { useEffect, useState } from "react";

const App = () => {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [search,setSearch] = useState("");


  const fetchProducts = () => {
    fetch("https://dummyjson.com/products")
      .then((res) => res.json())
      .then((data) => setProducts(data.products))
      .catch((error) => console.log(error));
  };

  useEffect(() => {
    fetchProducts();
  }, []);
  
  const searchproducts =()=>{
    returnproduct.filter((product) =>
      product.title.toLowerCase().includes(search.toLowerCase())
  );
};

  const addToCart = (product) => {
    const existingProduct = cart.find(
      (item) => item.id === product.id
    );

    if (existingProduct) {
      setCart(
        cart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };


  const removeFromCart = (id) => {
    setCart(cart.filter((item) => item.id !== id));
  };

  const increaseQuantity = (id) => {
    setCart(
      cart.map((item) =>
        item.id === id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };


  const decreaseQuantity = (id) => {
    setCart(
      cart
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };


  const calculateTotal = () => {
    return cart.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
  };

  return (
    <div>
      <h1>Shopping Cart</h1>

      <h2>Products</h2>

      <div>

       <input type="text" placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)} />

        {products.map((product) => (
          <div key={product.id}>
            <img
              src={product.thumbnail}
              alt={product.title}
              width="100"
            />

            <h3>{product.title}</h3>
            <p>Price: ${product.price}</p>

            <button onClick={() => addToCart(product)}>
              Add to Cart
            </button>
          </div>
        ))}
      </div>

      <hr />

      <h2>My Cart ({cart.reduce((total, item) => total + item.quantity, 0)})</h2>

      {cart.map((item) => (
        <div key={item.id}>
          <h3>{item.title}</h3>

          <p>Price: ${item.price}</p>
          <p>Quantity: {item.quantity}</p>

          <button onClick={() => increaseQuantity(item.id)}>
            +
          </button>

          <button onClick={() => decreaseQuantity(item.id)}>
            -
          </button>

          <button onClick={() => removeFromCart(item.id)}>
            Remove
          </button>

          <p>
            Subtotal: ${item.price * item.quantity}
          </p>
        </div>
      ))}

      <h2>Total Price: ${calculateTotal().toFixed(2)}</h2>
    </div>
  );
};

export default App;
