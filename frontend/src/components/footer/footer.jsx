import React from 'react';
import { FaFacebook, FaTwitter, FaInstagram } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="bg-gray-100 text-gray-700 py-8 px-4 border-t">
      <div className="max-w-6xl mx-auto">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* Quick Links */}
          <div>
            <h3 className="font-bold text-lg mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><a href="#" className="hover:text-blue-600 transition">Home</a></li>
              <li><a href="#" className="hover:text-blue-600 transition">Shop</a></li>
              <li><a href="#" className="hover:text-blue-600 transition">About</a></li>
              <li><a href="#" className="hover:text-blue-600 transition">Contact</a></li>
             </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="font-bold text-lg mb-4">Customer Service</h3>
            <ul className="space-y-2">
              <li><a href="#" className="hover:text-blue-600 transition">FAQs</a></li>
              <li><a href="#" className="hover:text-blue-600 transition">Shipping & Returns</a></li>
              <li><a href="#" className="hover:text-blue-600 transition">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-blue-600 transition">Terms of Service</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-bold text-lg mb-4">Contact Us</h3>
            <p className="mb-2">Email: support@shopeasy.com</p>
            <p className="mb-4">Phone: +977 9742441540</p>
            
            <div className="flex space-x-4">
              <a href="https://www.facebook.com/shrijan.giri.37/" className="text-gray-600 hover:text-blue-600 transition">
                <FaFacebook size={20} />
              </a>
              <a href="#" className="text-gray-600 hover:text-blue-600 transition">
                <FaTwitter size={20} />
              </a>
              <a href="https://www.instagram.com/lord_kaleen__/" className="text-gray-600 hover:text-blue-600 transition">
                <FaInstagram size={20} />
              </a>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="text-center pt-6 border-t border-gray-200">
          <p>&copy; {new Date().getFullYear()} ElectroHub. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;