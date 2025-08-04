// pages/AdminDashboard.jsx
import React, { useEffect, useState } from 'react';
import axios from 'axios';

const AdminDashboard = () => {
  const [summary, setSummary] = useState(null);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');

      const [summaryRes, usersRes, productsRes, ordersRes] = await Promise.all([
        axios.get('http://localhost:5000/api/sales/summary', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('http://localhost:5000/api/users', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('http://localhost:5000/api/products', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('http://localhost:5000/api/orders?limit=5', {
          headers: { Authorization: `Bearer ${token}` }
        }),
      ]);

      setSummary(summaryRes.data);
      setUsers(usersRes.data);
      setProducts(productsRes.data);
      setOrders(ordersRes.data);
    } catch (error) {
      console.error('Dashboard fetch error:', error.response?.data || error.message);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-blue-100 p-4 rounded shadow">
          <h2 className="font-semibold">Today's Sales</h2>
          <p>Orders: {summary?.today.order_count}</p>
          <p>Total: ${Number(summary?.today.total_sales)?.toFixed(2)}</p>
        </div>
        <div className="bg-green-100 p-4 rounded shadow">
          <h2 className="font-semibold">This Week</h2>
          <p>Orders: {summary?.weekly.order_count}</p>
          <p>Total: ${Number(summary?.weekly.total_sales).toFixed(2)}</p>
        </div>
        <div className="bg-yellow-100 p-4 rounded shadow">
          <h2 className="font-semibold">This Month</h2>
          <p>Orders: {Number(summary?.monthly.order_count)}</p>
          <p>Total: ${Number(summary?.monthly.total_sales)?.toFixed(2)}</p>
        </div>
      </div>

      {/* Users */}
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Users ({users.length})</h2>
        <ul className="bg-white shadow rounded p-4 max-h-40 overflow-y-auto">
          {users.map((user) => (
            <li key={user.id} className="border-b py-1">
              {user.full_name} ({user.role})
            </li>
          ))}
        </ul>
      </div>

      {/* Products */}
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Products ({products.length})</h2>
        <ul className="bg-white shadow rounded p-4 max-h-40 overflow-y-auto">
          {products.slice(0, 5).map((product) => (
            <li key={product.id} className="border-b py-1">
              {product.name} - ${product.price}
            </li>
          ))}
        </ul>
      </div>

      {/* Recent Orders */}
      <div>
        <h2 className="text-xl font-semibold mb-2">Recent Orders</h2>
        <ul className="bg-white shadow rounded p-4 max-h-60 overflow-y-auto">
          {orders.map((order) => (
            <li key={order.id} className="border-b py-2">
              <strong>#{order.id}</strong> by {order.user_name} (${order.total_amount})<br />
              Items: {order.order_items.length} | Date: {new Date(order.created_at).toLocaleString()}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default AdminDashboard;
