import { useState, useEffect } from 'react'
import ProductList from './components/ProductList'
import AddProductForm from './components/AddProductForm'

function App() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(false)
  const [scrapeLoading, setScrapeLoading] = useState(false)

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/products')
      const data = await res.json()
      setProducts(data)
    } catch (error) {
      console.error('Failed to fetch products', error)
    } finally {
      setLoading(false)
    }
  }

  const handleScrape = async () => {
    setScrapeLoading(true)
    try {
      await fetch('/api/scrape/batch', { method: 'POST' })
      // Wait a bit for DB update then refresh
      setTimeout(fetchProducts, 2000)
    } catch (error) {
      console.error('Scrape failed', error)
    } finally {
      setScrapeLoading(false)
    }
  }

  useEffect(() => {
    fetchProducts()
  }, [])

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Trend Engine 🧥</h1>
            <p className="text-gray-600">Track fashion prices automatically</p>
          </div>
          <button
            onClick={handleScrape}
            disabled={scrapeLoading}
            className={`px-4 py-2 rounded-lg font-medium text-white transition-colors
              ${scrapeLoading ? 'bg-gray-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'}
            `}
          >
            {scrapeLoading ? 'Scraping...' : 'Trigger Scrape Now'}
          </button>
        </header>

        <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Add New Product</h2>
          <AddProductForm onProductAdded={fetchProducts} />
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Tracked Products ({products.length})</h2>
            <button onClick={fetchProducts} className="text-sm text-indigo-600 hover:text-indigo-800">Refresh</button>
          </div>

          {loading ? (
            <div className="text-center py-8 text-gray-500">Loading products...</div>
          ) : (
            <ProductList products={products} onDelete={fetchProducts} />
          )}
        </div>
      </div>
    </div>
  )
}

export default App
