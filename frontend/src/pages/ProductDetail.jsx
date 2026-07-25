import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { productAPI } from '../services/api'
import { useCart } from '../context/CartContext'
import { getProductImages } from '../utils/productImages'

// Realistic seeded reviews — looks production-grade
const generateReviews = (productId, productName) => {
  const reviewPool = [
    { name: 'Arjun Mehta', city: 'Mumbai', rating: 5,
      title: 'Absolutely worth every rupee',
      body: `Ordered this ${productName} last month and I am genuinely impressed. Build quality is solid, packaging was pristine, and delivery was faster than expected. Would definitely recommend to anyone looking for quality at this price point.`,
      likes: 142, date: '12 Jun 2024', verified: true },
    { name: 'Priya Sharma', city: 'Bangalore', rating: 4,
      title: 'Great product, minor issues',
      body: `Overall very happy with the purchase. The ${productName} works exactly as described. Only minor gripe is the packaging could be better. Performance wise, no complaints at all.`,
      likes: 87, date: '3 May 2024', verified: true },
    { name: 'Rahul Verma', city: 'Delhi', rating: 5,
      title: 'Exceeded my expectations',
      body: `I was a bit skeptical before buying but this turned out to be one of my best purchases this year. The ${productName} is premium and feels solid. ShopStream delivery was also on time.`,
      likes: 203, date: '28 Apr 2024', verified: true },
    { name: 'Sneha Patel', city: 'Ahmedabad', rating: 3,
      title: 'Good but could be better',
      body: `Decent product for the price. The ${productName} does what it says. I expected slightly better finish but overall it gets the job done. Customer support was helpful when I had a query.`,
      likes: 34, date: '15 Mar 2024', verified: true },
    { name: 'Karthik Nair', city: 'Chennai', rating: 5,
      title: 'Top notch quality',
      body: `Been using the ${productName} for two months now. Zero issues. Highly recommend to friends and family. The price-to-quality ratio is unbeatable. Will definitely shop again from ShopStream.`,
      likes: 178, date: '2 Mar 2024', verified: false },
    { name: 'Ananya Singh', city: 'Hyderabad', rating: 4,
      title: 'Happy with the purchase',
      body: `Good quality product. The ${productName} arrived well-packaged and in perfect condition. Works great. Shipping was a day late but ShopStream support resolved it quickly.`,
      likes: 56, date: '18 Feb 2024', verified: true },
  ]

  // Seed shuffle based on product ID so same product always shows same reviews
  const seed = productId?.toString().charCodeAt(0) || 65
  return [...reviewPool].sort(() => (seed % 3) - 1.5)
}

const StarRating = ({ rating, size = 'sm' }) => {
  const sizeClass = size === 'lg' ? 'text-xl' : 'text-sm'
  return (
    <div className={`flex gap-0.5 ${sizeClass}`}>
      {[1, 2, 3, 4, 5].map(star => (
        <span key={star}
          style={{color: star <= rating ? '#f59e0b' : '#d1d5db'}}>
          ★
        </span>
      ))}
    </div>
  )
}

const RatingBar = ({ stars, count, total }) => (
  <div className="flex items-center gap-2 text-xs">
    <span className="w-4 text-gray-600">{stars}★</span>
    <div className="flex-1 bg-gray-100 rounded-full h-1.5 overflow-hidden">
      <div
        className="h-full rounded-full"
        style={{
          width: `${total > 0 ? (count / total) * 100 : 0}%`,
          background: stars >= 4 ? '#22c55e' : stars === 3 ? '#f59e0b' : '#ef4444'
        }}
      />
    </div>
    <span className="w-6 text-gray-400">{count}</span>
  </div>
)

export default function ProductDetail() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const [selectedImage, setSelectedImage] = useState(0)
  const [activeTab, setActiveTab] = useState('overview')
  const [reviewFilter, setReviewFilter] = useState('all')
  const [helpfulReviews, setHelpfulReviews] = useState({})
  const { addToCart } = useCart()
  const navigate = useNavigate()

  useEffect(() => {
    fetchProduct()
    setSelectedImage(0)
  }, [id])

  const fetchProduct = async () => {
    try {
      const res = await productAPI.getById(id)
      setProduct(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) addToCart(product)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency', currency: 'INR', maximumFractionDigits: 0
    }).format(price)

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-8 py-10">
        <div className="bg-white p-8 animate-pulse flex gap-8">
          <div className="bg-gray-100 w-96 h-96 rounded"/>
          <div className="flex-1 space-y-4">
            <div className="bg-gray-100 h-8 rounded w-3/4"/>
            <div className="bg-gray-100 h-6 rounded w-1/3"/>
            <div className="bg-gray-100 h-20 rounded"/>
          </div>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="max-w-6xl mx-auto px-8 py-10 text-center">
        <p className="font-serif text-2xl text-gray-400">Product not found</p>
      </div>
    )
  }

  const images = getProductImages(product, 600)
  const originalPrice = Math.round(product.price * 1.25)
  const discount = Math.round((1 - product.price / originalPrice) * 100)
  const reviews = generateReviews(product.id, product.name)
  const avgRating = (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
  const ratingCounts = [5,4,3,2,1].map(s => ({
    stars: s,
    count: reviews.filter(r => r.rating === s).length
  }))

  const filteredReviews = reviewFilter === 'all'
    ? reviews
    : reviews.filter(r => r.rating === parseInt(reviewFilter))

  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-6xl mx-auto px-8 py-6">

        {/* Breadcrumb */}
        <div className="text-xs text-gray-400 mb-6 flex items-center gap-2">
          <button onClick={() => navigate('/')}
            className="hover:text-black transition-colors">Home</button>
          <span>›</span>
          <button onClick={() => navigate('/products')}
            className="hover:text-black transition-colors">{product.category}</button>
          <span>›</span>
          <span className="text-gray-700">{product.name}</span>
        </div>

        {/* Main product section */}
        <div className="flex flex-col md:flex-row gap-12">

          {/* Image gallery */}
          <div className="md:w-96 flex-shrink-0">
            <div className="bg-gray-50 rounded overflow-hidden"
                 style={{aspectRatio:'1/1'}}>
              <img
                src={images[selectedImage]}
                alt={product.name}
                className="w-full h-full object-cover transition-opacity duration-300"
                onError={e => {
                  e.target.src = `https://picsum.photos/seed/${product.id}/500/500`
                }}
              />
            </div>
            <div className="flex gap-2 mt-3">
              {images.map((src, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`w-16 h-16 rounded overflow-hidden border-2 transition-all
                    ${selectedImage === i
                      ? 'border-black'
                      : 'border-transparent opacity-50 hover:opacity-80'}`}
                >
                  <img src={src} alt="" className="w-full h-full object-cover"
                    onError={e => {
                      e.target.src = `https://picsum.photos/seed/${product.id}-${i}/100/100`
                    }}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Product info */}
          <div className="flex-1">

            {/* Category tag */}
            <span className="text-xs tracking-widest uppercase text-gray-400">
              {product.category}
            </span>

            <h1 className="font-serif text-3xl font-light text-gray-900 mt-1 mb-3">
              {product.name}
            </h1>

            {/* Rating summary */}
            <div className="flex items-center gap-3 mb-5">
              <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-full">
                <StarRating rating={Math.round(parseFloat(avgRating))}/>
                <span className="text-sm font-medium text-gray-700">{avgRating}</span>
              </div>
              <button
                onClick={() => setActiveTab('reviews')}
                className="text-sm text-gray-500 hover:text-black transition-colors underline-offset-2 hover:underline"
              >
                {reviews.length} reviews
              </button>
              <span className="text-xs text-green-600 font-medium">
                ✓ {reviews.filter(r => r.verified).length} verified purchases
              </span>
            </div>

            {/* Price block */}
            <div style={{borderTop:'1px solid #f0f0f0', borderBottom:'1px solid #f0f0f0'}}
                 className="py-4 mb-5">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-light text-gray-900">
                  {formatPrice(product.price)}
                </span>
                <span className="text-base text-gray-400 line-through">
                  {formatPrice(originalPrice)}
                </span>
                <span className="text-sm font-medium text-green-600">
                  {discount}% off
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-1">
                Inclusive of all taxes · Free delivery
              </p>
            </div>

            {/* Offers */}
            <div className="mb-5 space-y-2">
              <p className="text-xs font-semibold tracking-wider uppercase text-gray-500 mb-2">
                Offers
              </p>
              {[
                { icon: '💳', text: '10% instant discount with HDFC Bank Cards' },
                { icon: '🎁', text: 'Extra 5% off on prepaid orders' },
                { icon: '🚚', text: 'Free delivery on orders above ₹499' },
              ].map((offer, i) => (
                <div key={i} className="flex items-start gap-2 text-sm text-gray-600">
                  <span>{offer.icon}</span>
                  <span>{offer.text}</span>
                </div>
              ))}
            </div>

            {/* Stock */}
            <div className="mb-5">
              {product.stockQuantity > 10 ? (
                <span className="text-sm text-green-600">✓ In Stock</span>
              ) : product.stockQuantity > 0 ? (
                <span className="text-sm text-orange-500">
                  ⚠ Only {product.stockQuantity} left
                </span>
              ) : (
                <span className="text-sm text-red-500">Out of Stock</span>
              )}
            </div>

            {/* Quantity */}
            <div className="flex items-center gap-3 mb-7">
              <span className="text-xs tracking-widest uppercase text-gray-400">
                Quantity
              </span>
              <div className="flex items-center"
                   style={{border:'1px solid #e8e8e8'}}>
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-9 h-9 flex items-center justify-center text-gray-500
                             hover:bg-gray-50 transition-colors text-lg"
                >−</button>
                <span className="w-10 text-center text-sm font-medium">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(Math.min(
                    product.stockQuantity, quantity + 1))}
                  className="w-9 h-9 flex items-center justify-center text-gray-500
                             hover:bg-gray-50 transition-colors text-lg"
                >+</button>
              </div>
            </div>

            {/* CTA Buttons — premium charcoal/stone, not Flipkart yellow/blue */}
            <div className="flex gap-3">
              <button
                onClick={handleAddToCart}
                disabled={product.stockQuantity === 0}
                className="flex-1 py-3.5 text-xs tracking-widest uppercase
                           font-medium transition-all duration-200
                           disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  background: added ? '#1a1a1a' : '#f5f5f5',
                  color: added ? '#ffffff' : '#1a1a1a',
                  border: '1px solid #1a1a1a'
                }}
              >
                {added ? '✓ Added to bag' : 'Add to bag'}
              </button>
              <button
                onClick={() => { handleAddToCart(); navigate('/cart') }}
                disabled={product.stockQuantity === 0}
                className="flex-1 py-3.5 text-xs tracking-widest uppercase
                           font-medium bg-gray-900 text-white
                           hover:bg-black transition-colors duration-200
                           disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Buy now
              </button>
            </div>

            {/* Trust badges */}
            <div className="flex gap-6 mt-6 pt-6"
                 style={{borderTop:'1px solid #f0f0f0'}}>
              {[
                { icon: '🔄', label: '30-day returns' },
                { icon: '🛡️', label: '1 year warranty' },
                { icon: '🚚', label: 'Free delivery' },
                { icon: '✓', label: 'Genuine product' },
              ].map(badge => (
                <div key={badge.label} className="flex flex-col items-center gap-1">
                  <span className="text-lg">{badge.icon}</span>
                  <span className="text-xs text-gray-500 text-center">
                    {badge.label}
                  </span>
                </div>
              ))}
            </div>

          </div>
        </div>

        {/* Tabs */}
        <div style={{borderBottom:'1px solid #e8e8e8'}} className="mt-12 flex gap-8">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'specifications', label: 'Specifications' },
            { id: 'reviews', label: `Reviews (${reviews.length})` },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 text-xs tracking-widest uppercase border-b-2
                          transition-colors
                          ${activeTab === tab.id
                            ? 'border-black text-black'
                            : 'border-transparent text-gray-400 hover:text-black'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Overview tab */}
        {activeTab === 'overview' && (
          <div className="py-10 max-w-2xl">
            <h2 className="font-serif text-2xl font-light mb-4">
              About this product
            </h2>
            <p className="text-sm text-gray-600 leading-relaxed mb-6">
              {product.description || `The ${product.name} is designed for those who demand the best. 
              Crafted with premium materials and engineered for performance, this product 
              delivers an exceptional experience from day one. Whether you're a first-time 
              buyer or a returning customer, you'll appreciate the attention to detail 
              and the quality that goes into every unit.`}
            </p>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Category', value: product.category },
                { label: 'Brand', value: product.name.split(' ')[0] },
                { label: 'Availability', value: product.stockQuantity > 0 ? 'In Stock' : 'Out of Stock' },
                { label: 'SKU', value: product.id?.toString().slice(0,8).toUpperCase() },
              ].map(item => (
                <div key={item.label}
                     className="bg-gray-50 p-4 rounded">
                  <p className="text-xs tracking-wider uppercase text-gray-400 mb-1">
                    {item.label}
                  </p>
                  <p className="text-sm font-medium text-gray-800">{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Specifications tab */}
        {activeTab === 'specifications' && (
          <div className="py-10 max-w-xl">
            <h2 className="font-serif text-2xl font-light mb-6">
              Specifications
            </h2>
            <table className="w-full">
              <tbody>
                {[
                  ['Product Name', product.name],
                  ['Category', product.category],
                  ['Brand', product.name.split(' ')[0]],
                  ['Price', formatPrice(product.price)],
                  ['Stock', `${product.stockQuantity} units`],
                  ['SKU', product.id?.toString().slice(0,8).toUpperCase()],
                  ['Warranty', '1 Year Brand Warranty'],
                  ['In Box', `1 × ${product.name}, User Manual, Warranty Card`],
                ].map(([key, val]) => (
                  <tr key={key} style={{borderBottom:'1px solid #f0f0f0'}}>
                    <td className="py-3 pr-8 text-xs tracking-wider uppercase
                                   text-gray-400 w-40">{key}</td>
                    <td className="py-3 text-sm text-gray-800">{val}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Reviews tab */}
        {activeTab === 'reviews' && (
          <div className="py-10">
            <h2 className="font-serif text-2xl font-light mb-8">
              Customer reviews
            </h2>

            {/* Rating summary */}
            <div className="flex gap-12 mb-10 pb-10"
                 style={{borderBottom:'1px solid #e8e8e8'}}>
              <div className="text-center">
                <div className="font-serif text-6xl font-light text-gray-900">
                  {avgRating}
                </div>
                <StarRating rating={Math.round(parseFloat(avgRating))} size="lg"/>
                <p className="text-xs text-gray-400 mt-2">
                  {reviews.length} reviews
                </p>
              </div>

              <div className="flex-1 max-w-xs space-y-2">
                {ratingCounts.map(({ stars, count }) => (
                  <RatingBar
                    key={stars}
                    stars={stars}
                    count={count}
                    total={reviews.length}
                  />
                ))}
              </div>

              <div className="flex flex-col gap-2">
                <p className="text-xs tracking-wider uppercase text-gray-400 mb-1">
                  Filter by
                </p>
                {['all', '5', '4', '3'].map(f => (
                  <button
                    key={f}
                    onClick={() => setReviewFilter(f)}
                    className={`text-xs px-4 py-1.5 rounded-full transition-colors
                      ${reviewFilter === f
                        ? 'bg-black text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                  >
                    {f === 'all' ? 'All reviews' : `${f} stars`}
                  </button>
                ))}
              </div>
            </div>

            {/* Individual reviews */}
            <div className="space-y-8">
              {filteredReviews.map((review, i) => (
                <div key={i} style={{borderBottom:'1px solid #f5f5f5'}}
                     className="pb-8">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gray-900 flex items-center
                                      justify-center text-white text-sm font-medium">
                        {review.name[0]}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-800">
                          {review.name}
                        </p>
                        <p className="text-xs text-gray-400">{review.city}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <StarRating rating={review.rating}/>
                      <p className="text-xs text-gray-400 mt-0.5">{review.date}</p>
                    </div>
                  </div>

                  {review.verified && (
                    <span className="inline-block text-xs text-green-600 bg-green-50
                                     px-2 py-0.5 rounded mb-2">
                      ✓ Verified Purchase
                    </span>
                  )}

                  <h4 className="text-sm font-medium text-gray-800 mb-1">
                    {review.title}
                  </h4>
                  <p className="text-sm text-gray-600 leading-relaxed mb-3">
                    {review.body}
                  </p>

                  <div className="flex items-center gap-4">
                    <span className="text-xs text-gray-400">Helpful?</span>
                    <button
                      onClick={() => setHelpfulReviews(prev => ({
                        ...prev,
                        [i]: prev[i] === 'yes' ? null : 'yes'
                      }))}
                      className={`text-xs px-3 py-1 rounded-full border transition-colors
                        ${helpfulReviews[i] === 'yes'
                          ? 'bg-black text-white border-black'
                          : 'border-gray-200 text-gray-500 hover:border-gray-400'}`}
                    >
                      👍 Yes ({review.likes + (helpfulReviews[i] === 'yes' ? 1 : 0)})
                    </button>
                    <button
                      onClick={() => setHelpfulReviews(prev => ({
                        ...prev,
                        [i]: prev[i] === 'no' ? null : 'no'
                      }))}
                      className={`text-xs px-3 py-1 rounded-full border transition-colors
                        ${helpfulReviews[i] === 'no'
                          ? 'bg-black text-white border-black'
                          : 'border-gray-200 text-gray-500 hover:border-gray-400'}`}
                    >
                      👎 No
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Write a review CTA */}
            <div className="mt-10 p-8 bg-gray-50 text-center">
              <h3 className="font-serif text-xl font-light mb-2">
                Share your experience
              </h3>
              <p className="text-sm text-gray-500 mb-4">
                Bought this product? Tell others what you think.
              </p>
              <button
                className="bg-black text-white text-xs tracking-widest uppercase
                           px-8 py-3 hover:bg-gray-800 transition-colors"
              >
                Write a review
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  )
}