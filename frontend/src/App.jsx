
import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [foods, setFoods] = useState([]);
  const [cart, setCart] = useState([]);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Get food items from MongoDB through backend
  useEffect(() => {
    fetch("https://food-ordering-backend-zi9q.onrender.com/api/foods")
      .then((res) => {
        if (!res.ok) throw new Error("Unable to load food items");
        return res.json();
      })
      .then((data) => setFoods(data))
      .catch((error) => {
        console.log(error);
        setMessage("Unable to load food items. Check backend server.");
      });
  }, []);

  // Food images
  const getImage = (foodName) => {
    const images = {
      "Chicken Burger":
        "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400",
      "Cheese Sandwich":
        "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400",
      "Veg Burger":
        "https://images.unsplash.com/photo-1520072959219-c595dc870360?w=400",
      "French Fries":
        "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400",
      "Chicken Pizza":
        "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400"
    };

    return images[foodName] ||
      "https://placehold.co/400x250?text=Food";
  };

  // Add food to cart
  const addToCart = (food) => {
    setCart((previousCart) => [...previousCart, food]);
    setMessage(`${food.name} added to cart!`);
  };

  // Remove food from cart
  const removeItem = (index) => {
    setCart((previousCart) =>
      previousCart.filter((_, i) => i !== index)
    );
    setMessage("Item removed from cart.");
  };

  // Calculate total amount
  const total = cart.reduce(
    (sum, item) => sum + Number(item.price),
    0
  );

  // Place order
  const placeOrder = async (e) => {
    e.preventDefault();

    if (cart.length === 0) {
      setMessage("Please add food items to your cart first!");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        "https://food-ordering-backend-zi9q.onrender.com/api/orders",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            customerName: name,
            phone: phone,
            address: address,
            items: cart.map((item) => ({
              name: item.name,
              price: item.price
            })),
            total: total
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Order failed");
      }

      setMessage("Your order has been placed successfully!");

      setCart([]);
      setName("");
      setPhone("");
      setAddress("");

    } catch (error) {
      console.log(error);
      setMessage(error.message || "Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">

      <h1>🍔 Online Food Ordering</h1>

      {/* FOOD MENU */}
      <section>
        <h2>Our Food Menu</h2>

        {foods.length === 0 ? (
          <p>No food items available. Please check MongoDB.</p>
        ) : (
          <div className="food-list">
            {foods.map((food) => (
              <div className="food-card" key={food._id}>

                <img
                  src={getImage(food.name)}
                  alt={food.name}
                />

                <h3>{food.name}</h3>

                <p>Price: ₹{food.price}</p>

                <p>{food.category}</p>

                <button onClick={() => addToCart(food)}>
                  Add to Cart
                </button>

              </div>
            ))}
          </div>
        )}
      </section>

      {/* SHOPPING CART */}
      <section className="cart">
        <h2>🛒 My Cart</h2>

        <p>Total Items: {cart.length}</p>

        {cart.length === 0 ? (
          <p>Your cart is empty. Please add food items.</p>
        ) : (
          cart.map((item, index) => (
            <div className="cart-item" key={index}>
              <span>
                {item.name} - ₹{item.price}
              </span>

              <button onClick={() => removeItem(index)}>
                Remove
              </button>
            </div>
          ))
        )}

        <h3>Total Amount: ₹{total}</h3>
      </section>

      {/* CUSTOMER CHECKOUT */}
      <section className="checkout">
        <h2>Customer Checkout</h2>

        <form onSubmit={placeOrder}>

          <input
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <input
            type="tel"
            placeholder="Enter phone number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />

          <textarea
            placeholder="Enter delivery address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Placing Order..." : "Place Order"}
          </button>

        </form>

        {message && <p>{message}</p>}
      </section>

    </div>
  );
}

export default App;
