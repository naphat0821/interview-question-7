"use client";

import React, { useState } from 'react';

interface ProductFormProps {
  onSuccess: () => void;
}

export default function ProductForm({ onSuccess }: ProductFormProps) {
  const [productCode, setProductCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const formatProductCode = (value: string) => {
    // Remove all non-alphanumeric characters and convert to uppercase
    const cleaned = value.replace(/[^A-Z0-9]/gi, '').toUpperCase();
    
    // Limit to 30 characters
    const truncated = cleaned.substring(0, 30);
    
    // Apply mask xxxxx-xxxxx-xxxxx-xxxxx-xxxxx-xxxxx
    const chunks = truncated.match(/.{1,5}/g) || [];
    return chunks.join('-');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatProductCode(e.target.value);
    setProductCode(formatted);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (productCode.length !== 35) { // 30 chars + 5 dashes
      setError('Product Code must be exactly 30 characters (xxxxx-xxxxx-xxxxx-xxxxx-xxxxx-xxxxx)');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productCode }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong');
      }

      setProductCode('');
      onSuccess();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-green-600 mb-8">
      <h2 className="text-xl font-bold text-gray-800 mb-4">Add New Product</h2>
      <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4">
        <div className="flex-1">
          <input
            type="text"
            value={productCode}
            onChange={handleChange}
            placeholder="XXXXX-XXXXX-XXXXX-XXXXX-XXXXX-XXXXX"
            className="w-full p-3 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono uppercase"
            maxLength={35}
          />
          {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
        </div>
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded transition duration-200 disabled:bg-blue-400"
        >
          {loading ? 'ADDING...' : 'ADD'}
        </button>
      </form>
    </div>
  );
}
