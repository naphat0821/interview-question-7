"use client";

import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';

interface Product {
  id: number;
  productCode: string;
}

interface ProductTableProps {
  products: Product[];
  onDeleteSuccess: () => void;
}

export default function ProductTable({ products, onDeleteSuccess }: ProductTableProps) {
  const [showQRModal, setShowQRModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  const openQRModal = async (product: Product) => {
    setSelectedProduct(product);
    try {
      const url = await QRCode.toDataURL(product.productCode, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#ffffff',
        },
      });
      setQrDataUrl(url);
      setShowQRModal(true);
    } catch (err) {
      console.error(err);
    }
  };

  const openDeleteModal = (product: Product) => {
    setSelectedProduct(product);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    if (!selectedProduct) return;
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/products/${selectedProduct.id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        setShowDeleteModal(false);
        onDeleteSuccess();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to delete product');
      }
    } catch (err) {
      console.error(err);
      alert('An error occurred while deleting');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <table className="w-full text-left">
        <thead className="bg-green-600 text-white">
          <tr>
            <th className="p-4 font-semibold uppercase text-sm">Id</th>
            <th className="p-4 font-semibold uppercase text-sm">Product Code</th>
            <th className="p-4 font-semibold uppercase text-sm text-center">View</th>
            <th className="p-4 font-semibold uppercase text-sm text-center">Delete</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {products.length === 0 ? (
            <tr>
              <td colSpan={4} className="p-8 text-center text-gray-500">No products found.</td>
            </tr>
          ) : (
            products.map((product) => (
              <tr key={product.id} className="hover:bg-gray-50 transition duration-150">
                <td className="p-4 text-gray-700">{product.id}</td>
                <td className="p-4 font-mono text-gray-800">{product.productCode}</td>
                <td className="p-4 text-center">
                  <button
                    onClick={() => openQRModal(product)}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-1 rounded text-sm transition"
                  >
                    QR
                  </button>
                </td>
                <td className="p-4 text-center">
                  <button
                    onClick={() => openDeleteModal(product)}
                    className="bg-red-500 hover:bg-red-600 text-white px-4 py-1 rounded text-sm transition"
                  >
                    ลบ
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* QR Code Modal */}
      {showQRModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-sm w-full p-8 flex flex-col items-center">
            <h3 className="text-xl font-bold mb-4 text-gray-800">Product QR Code</h3>
            <p className="text-xs font-mono text-gray-500 mb-6 break-all text-center">
              {selectedProduct?.productCode}
            </p>
            <div className="bg-gray-100 p-4 rounded-lg mb-8">
              {qrDataUrl && <img src={qrDataUrl} alt="QR Code" className="w-64 h-64" />}
            </div>
            <button
              onClick={() => setShowQRModal(false)}
              className="w-full bg-gray-800 hover:bg-gray-900 text-white font-bold py-3 rounded-lg transition"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-8">
            <h3 className="text-lg font-bold mb-4 text-gray-900">ยืนยันการลบข้อมูล</h3>
            <p className="text-gray-600 mb-8">
              ต้องการลบข้อมูล รหัสสินค้า <span className="font-mono font-bold text-red-600">{selectedProduct?.productCode}</span> หรือไม่ ?
            </p>
            <div className="flex gap-4">
              <button
                disabled={isDeleting}
                onClick={handleDelete}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition disabled:bg-blue-300"
              >
                {isDeleting ? 'กำลังลบ...' : 'ตกลง'}
              </button>
              <button
                disabled={isDeleting}
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-lg transition disabled:bg-red-300"
              >
                ยกเลิก
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
