// components/ProductCard.jsx
import React, { useState } from 'react';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const ProductCard = ({ product, onAddToCart, onAddReview }) => {
  const [reviews, setReviews] = useState(product.reviews || []);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  const handleRatingSubmit = () => {
    if (rating === 0) return;
    
    const newReview = { rating: rating };
    setReviews([...reviews, newReview]);
    
    if (onAddReview) {
      onAddReview(product.id, rating);
    }
    
    setRating(0);
    toast.success('Thank you for your rating!');
  };

  const averageRating = product.average_rating || 
    (reviews.length > 0 
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length 
      : 0);

  const handleAddToCart = async () => {
    setIsAddingToCart(true);
    try {
      await onAddToCart(product);
      toast.success(`${product.name} added to cart!`);
    } catch (error) {
      toast.error('Failed to add item to cart');
    } finally {
      setIsAddingToCart(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition duration-300 transform hover:-translate-y-2 h-full flex flex-col">
      <div className="relative h-48 md:h-56">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'https://via.placeholder.com/300?text=Product+Image';
          }}
        />
        {averageRating > 0 && (
          <div className="absolute top-2 right-2 bg-yellow-400 text-gray-900 text-xs font-bold px-2 py-1 rounded-full flex items-center">
            {averageRating.toFixed(1)} ★
          </div>
        )}
      </div>
      
      <div className="p-4 md:p-6 flex flex-col flex-grow">
        <div className="flex-grow">
          <h3 className="text-lg md:text-xl font-semibold text-gray-900 mb-2 line-clamp-2">
            {product.name}
          </h3>
          <p className="text-gray-600 text-sm mb-3 line-clamp-3">
            {product.description}
          </p>
        </div>

        {/* Rating Section */}
        <div className="mb-4">
          <div className="flex items-center mb-1">
            <span className="font-medium text-gray-700 mr-2">
              {averageRating.toFixed(1)}
            </span>
            {[1, 2, 3, 4, 5].map((star) => (
              <span 
                key={star} 
                className={`text-lg ${star <= Math.round(averageRating) ? 'text-yellow-400' : 'text-gray-300'}`}
              >
                ★
              </span>
            ))}
            <span className="text-sm text-gray-500 ml-2">
              ({product.review_count || reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
            </span>
          </div>

          {onAddReview && (
            <div className="flex items-center mt-2">
              <span className="text-sm text-gray-600 mr-2">Your rating:</span>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className="text-xl focus:outline-none"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                >
                  <span className={star <= (hoverRating || rating) ? 'text-yellow-400' : 'text-gray-300'}>
                    {star <= (hoverRating || rating) ? '★' : '☆'}
                  </span>
                </button>
              ))}

              <button
                onClick={handleRatingSubmit}
                disabled={rating === 0}
                className={`ml-2 px-2 py-1 text-xs rounded transition ${
                  rating === 0 
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                Rate
              </button>
            </div>
          )}
        </div>
        
        <div className="flex justify-between items-center mt-auto">
          <span className="text-xl font-bold text-gray-900">Rs. {product.price.toFixed(2)}</span>
          <button
            onClick={handleAddToCart}
            disabled={isAddingToCart}
            className={`bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-full transition duration-200 flex items-center ${
              isAddingToCart ? 'opacity-75' : ''
            }`}
          >
            {isAddingToCart ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Adding...
              </>
            ) : (
              'Add to Cart'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;