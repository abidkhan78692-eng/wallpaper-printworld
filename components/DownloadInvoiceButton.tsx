"use client";

import React from "react";

interface DownloadInvoiceButtonProps {
  orderId: number;
  className?: string;
}

const DownloadInvoiceButton: React.FC<DownloadInvoiceButtonProps> = ({ orderId, className }) => {
  const handleDownload = () => {
    if (!orderId) return alert("Invalid order ID");
    window.open(`/api/invoice/${orderId}`, "_blank");
  };

  return (
    <button
      onClick={handleDownload}
      className={`bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-700 w-fit transition ${className || ""}`}
    >
      Download Invoice
    </button>
  );
};

export default DownloadInvoiceButton;
