import { useState } from 'react'

export default function AddProductForm({ onProductAdded }) {
    const [url, setUrl] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')
        setSuccess('')

        try {
            const res = await fetch('/api/products', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url })
            })

            const data = await res.json()

            if (!res.ok) {
                throw new Error(data.error || 'Failed to add product')
            }

            setSuccess('Product added successfully!')
            setUrl('')
            if (onProductAdded) onProductAdded()

            // Clear success message after 3 seconds
            setTimeout(() => setSuccess(''), 3000)

        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="flex gap-4 items-start">
            <div className="flex-1">
                <input
                    type="url"
                    placeholder="Paste Myntra or H&M product URL here..."
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                />
                {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
                {success && <p className="text-green-500 text-sm mt-1">{success}</p>}
            </div>
            <button
                type="submit"
                disabled={loading}
                className={`px-6 py-2 bg-black text-white rounded-lg font-medium hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed`}
            >
                {loading ? 'Adding...' : 'Track Product'}
            </button>
        </form>
    )
}
