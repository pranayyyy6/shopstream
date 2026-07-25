import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { productAPI } from '../services/api'
import ProductCard from '../components/ProductCard'

const heroSlides = [
  {
    image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1400&h=800&fit=crop',
    tag: 'New Collection',
    title: 'Crafted\nfor you.',
    category: 'Clothing'
  },
  {
    image: 'https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=1400&h=800&fit=crop',
    tag: 'Top Picks',
    title: 'Move\nwith purpose.',
    category: 'Sports'
  },
  {
    image: 'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=1400&h=800&fit=crop',
    tag: 'Tech Edit',
    title: 'Power\nin your hands.',
    category: 'Electronics'
  },
]

const editorialBlocks = [
  {
    image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=600&fit=crop',
    label: 'The Edit',
    title: 'Electronics',
    sub: 'New season arrivals',
    category: 'Electronics',
    size: 'large'
  },
  {
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&h=400&fit=crop',
    label: 'Step Up',
    title: 'Footwear',
    sub: 'Best sellers',
    category: 'Footwear',
    size: 'small'
  },
  {
    image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&h=400&fit=crop',
    label: 'Read More',
    title: 'Books',
    sub: 'Curated reads',
    category: 'Books',
    size: 'small'
  },
]

export default function Home() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [currentSlide, setCurrentSlide] = useState(0)
  const navigate = useNavigate()

  useEffect(() => {
    fetchProducts()
    const timer = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % heroSlides.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [])

  const fetchProducts = async () => {
    try {
      const res = await productAPI.getAll()
      setProducts(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const slide = heroSlides[currentSlide]

  return (
    <div className="bg-white min-h-screen">

      {/* HERO — Full width editorial */}
      <div className="relative h-screen overflow-hidden">
        <img
          src={slide.image}
          alt={slide.title}
          className="w-full h-full object-cover transition-opacity duration-700"
          key={currentSlide}
        />
        {/* Overlay */}
        <div className="absolute inset-0 bg-black/20"/>

        {/* Text */}
        <div className="absolute bottom-20 left-16 text-white">
          <p className="text-xs tracking-widest uppercase mb-4 opacity-80">
            {slide.tag}
          </p>
          <h1 className="font-serif text-8xl font-light leading-none mb-8"
              style={{whiteSpace: 'pre-line'}}>
            {slide.title}
          </h1>
          <button
            onClick={() => navigate(`/products?category=${slide.category}`)}
            className="border border-white text-white text-xs tracking-widest
                       uppercase px-8 py-3 hover:bg-white hover:text-black
                       transition-all duration-300"
          >
            Discover
          </button>
        </div>

        {/* Slide indicators */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3">
          {heroSlides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentSlide(i)}
              className={`transition-all duration-300 ${
                i === currentSlide
                  ? 'w-8 h-0.5 bg-white'
                  : 'w-4 h-0.5 bg-white/40'
              }`}
            />
          ))}
        </div>

        {/* Scroll hint */}
        <div className="absolute bottom-8 right-16 text-white/60 text-xs
                        tracking-widest uppercase flex items-center gap-2">
          <span>Scroll</span>
          <div className="w-8 h-px bg-white/40"/>
        </div>
      </div>

      {/* EDITORIAL GRID */}
      <div className="max-w-7xl mx-auto px-8 py-20">
        <div className="flex items-center justify-between mb-12">
          <div>
            <p className="text-xs tracking-widest uppercase text-gray-400 mb-2">
              Curated for you
            </p>
            <h2 className="font-serif text-4xl font-light">Shop by category</h2>
          </div>
          <Link
            to="/products"
            className="text-xs tracking-widest uppercase border-b border-black
                       pb-0.5 hover:text-gray-500 hover:border-gray-500
                       transition-colors"
          >
            View all
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-6">
          {/* Large block */}
          <div className="col-span-2 row-span-2 relative overflow-hidden
                          group cursor-pointer img-zoom h-96"
               onClick={() => navigate(`/products?category=${editorialBlocks[0].category}`)}>
            <img
              src={editorialBlocks[0].image}
              alt={editorialBlocks[0].title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30
                            transition-colors"/>
            <div className="absolute bottom-8 left-8 text-white">
              <p className="text-xs tracking-widest uppercase opacity-70 mb-1">
                {editorialBlocks[0].label}
              </p>
              <h3 className="font-serif text-3xl font-light">
                {editorialBlocks[0].title}
              </h3>
              <p className="text-sm text-white/70 mt-1">
                {editorialBlocks[0].sub}
              </p>
            </div>
          </div>

          {/* Small blocks */}
          {editorialBlocks.slice(1).map((block, i) => (
            <div
              key={i}
              className="relative overflow-hidden group cursor-pointer
                         img-zoom h-44"
              onClick={() => navigate(`/products?category=${block.category}`)}
            >
              <img
                src={block.image}
                alt={block.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30
                              transition-colors"/>
              <div className="absolute bottom-5 left-5 text-white">
                <p className="text-xs tracking-widest uppercase opacity-70 mb-0.5">
                  {block.label}
                </p>
                <h3 className="font-serif text-xl font-light">{block.title}</h3>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* DIVIDER */}
      <div className="border-t border-gray-100 mx-8"/>

      {/* FEATURED PRODUCTS */}
      <div className="max-w-7xl mx-auto px-8 py-20">
        <div className="flex items-center justify-between mb-12">
          <div>
            <p className="text-xs tracking-widest uppercase text-gray-400 mb-2">
              Hand-picked
            </p>
            <h2 className="font-serif text-4xl font-light">Featured products</h2>
          </div>
          <Link
            to="/products"
            className="text-xs tracking-widest uppercase border-b border-black
                       pb-0.5 hover:text-gray-500 hover:border-gray-500
                       transition-colors"
          >
            Shop all
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-100 rounded" style={{aspectRatio:'3/4'}}/>
                <div className="mt-3 bg-gray-100 h-4 rounded w-3/4"/>
                <div className="mt-2 bg-gray-100 h-4 rounded w-1/2"/>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {products.slice(0, 8).map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>

      {/* FULL WIDTH BANNER */}
      <div className="relative h-80 overflow-hidden mx-8 mb-20">
        <img
          src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1400&h=400&fit=crop"
          alt="promotion"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40 flex items-center
                        justify-center flex-col text-white text-center">
          <p className="text-xs tracking-widest uppercase mb-3 opacity-70">
            Limited time
          </p>
          <h2 className="font-serif text-5xl font-light mb-6">
            Up to 40% off
          </h2>
          <Link
            to="/products"
            className="border border-white text-white text-xs tracking-widest
                       uppercase px-8 py-3 hover:bg-white hover:text-black
                       transition-all duration-300"
          >
            Shop the sale
          </Link>
        </div>
      </div>

      {/* FOOTER */}
      <footer style={{borderTop: '1px solid #e8e8e8'}}
              className="py-12 px-8">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="font-serif text-2xl font-light">ShopStream</div>
          <div className="flex gap-8">
            {['About', 'Contact', 'Privacy'].map(item => (
              <span key={item}
                    className="text-xs tracking-widest uppercase text-gray-400
                               hover:text-black cursor-pointer transition-colors">
                {item}
              </span>
            ))}
          </div>
          <p className="text-xs text-gray-400">
            © 2024 ShopStream. Powered by Java microservices.
          </p>
        </div>
      </footer>

    </div>
  )
}