import React from "react";

const cart = () =>{
    return(
       <div className="bg-white rounded-xl shadow-md p-6 space-y-6">
  <h2 className="text-2xl font-bold text-gray-900">Your Cart</h2>
  {cartItems.length === 0 ? (
    <p className="text-gray-500">Your cart is empty.</p>
  ) : (
    cartItems.map((item) => (
      <div key={item.id} className="flex items-center justify-between border-b pb-4">
        <div className="flex items-center space-x-4">
          <img 
            src={item.image} 
            alt={item.name} 
            className="w-20 h-20 object-cover rounded-lg"
          />
          <div>
            <h4 className="text-lg font-semibold text-gray-800">{item.name}</h4>
            <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-lg font-bold text-gray-900">${(item.price * item.quantity).toFixed(2)}</p>
          <button className="text-red-500 hover:text-red-700 text-sm mt-1">
            Remove
          </button>
        </div>
      </div>
    ))
  )}
  {cartItems.length > 0 && (
    <div className="pt-4 border-t flex justify-between items-center">
      <span className="text-xl font-bold text-gray-900">
        Total: ${cartItems.reduce((total, item) => total + item.price * item.quantity, 0).toFixed(2)}
      </span>
      <button className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded-full transition duration-200">
        Checkout
      </button>
    </div>
  )}
</div>

    );
}

export default cart;