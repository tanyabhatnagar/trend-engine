export default function ProductList({ products, onDelete }) {
    if (products.length === 0) {
        return <div className="text-center py-10 text-gray-500">No products tracked yet. Add one above!</div>
    }

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to stop tracking this product?')) return

        try {
            const res = await fetch(`/api/products/${id}`, { method: 'DELETE' })
            if (res.ok) {
                if (onDelete) onDelete()
            }
        } catch (error) {
            console.error('Failed to delete', error)
        }
    }

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Platform</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price (INR)</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {products.map((product) => (
                        <tr key={product._id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center">
                                    <div className="ml-0">
                                        <div className="text-sm font-medium text-gray-900 truncate max-w-xs" title={product.name}>
                                            {product.name || 'Loading Name...'}
                                        </div>
                                        <div className="text-sm text-gray-500 truncate max-w-xs">
                                            <a href={product.url} target="_blank" rel="noopener noreferrer" className="hover:underline text-indigo-500">
                                                Visit Link
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                  ${product.platform === 'myntra' ? 'bg-pink-100 text-pink-800' : 'bg-red-100 text-red-800'}`}>
                                    {product.platform}
                                </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm text-gray-900 font-bold">₹{product.currentPrice}</div>
                                {product.availability ? (
                                    <span className="text-xs text-green-600">In Stock</span>
                                ) : (
                                    <span className="text-xs text-red-600">Out of Stock</span>
                                )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                  ${product.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                    {product.status}
                                </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <button
                                    onClick={() => handleDelete(product._id)}
                                    className="text-red-600 hover:text-red-900"
                                >
                                    Delete
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
