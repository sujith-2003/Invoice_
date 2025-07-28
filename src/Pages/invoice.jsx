import React from 'react';
import { useRef, useState, useEffect } from "react";
import { Trash2, PlusCircle, Download, Printer, Edit2, Check, X, ChevronLeft } from "lucide-react";
// import html2pdf from "html2pdf.js";

// Sample Product Images
import wirelessHeadphones from "../assets/images.jpg";
import smartWatch from "../assets/smartwatch.jpg";
import vrHeadset from "../assets/VR Headset.jpg";
import bluetoothSpeaker from "../assets/Bluetooth Speaker.jpg";
import gamingMouse from "../assets/Gaming Mouse.jpg";
import gamingKeyboard from "../assets/71kr3WAj1FL._AC_SL1500_.jpg";

// Product List
const allProducts = [
  { id: 1, name: 'Wireless Headphones', price: 99, level: 3, image: wirelessHeadphones, description: 'High-quality wireless headphones with noise cancellation and 30-hour battery life.' },
  { id: 2, name: 'Smart Watch', price: 149, level: 5, image: smartWatch, description: 'Smartwatch with health tracking, GPS, and water resistance.' },
  { id: 3, name: 'VR Headset', price: 299, level: 10, image: vrHeadset, description: 'Immersive virtual reality headset with 110° field of view.' },
  { id: 4, name: 'Bluetooth Speaker', price: 79, level: 2, image: bluetoothSpeaker, description: 'Portable Bluetooth speaker with 20W output and IPX7 waterproof rating.' },
  { id: 5, name: 'Gaming Mouse', price: 59, level: 7, image: gamingMouse, description: 'RGB Gaming Mouse with 16000 DPI and programmable buttons.' },
  { id: 6, name: 'Gaming Keyboard', price: 89, level: 6, image: gamingKeyboard, description: 'Mechanical RGB Gaming Keyboard with customizable macro keys.' },
];

const InvoiceBuilder = () => {
  const invoiceRef = useRef();
  const modalRef = useRef();

  const [items, setItems] = useState([{ description: "Web Design Services", qty: 1, rate: 500, discount: 0, image: null }]);
  const [invoiceNumber, setInvoiceNumber] = useState("INV-2025-00123");
  const [invoiceDate, setInvoiceDate] = useState(new Date().toLocaleDateString());
  const [client, setClient] = useState({
    name: "John Doe",
    address: "123 Main Street, Mumbai",
    email: "john@example.com",
    phone: "9876543210",
    gst: "27AAACF1234F1Z5",
    status: "Unpaid",
  });
  const [company] = useState({
    name: "Internet Pvt. Ltd.",
    address: "Embassy Tech Village, TamilNadu",
    email: "support@flipkart.com",
    gst: "29ABCDE1234F1Z7",
    logo: null
  });

  const [showModal, setShowModal] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [taxRate, setTaxRate] = useState(0.18);
  const [editInvoiceNumber, setEditInvoiceNumber] = useState(false);
  const [editInvoiceDate, setEditInvoiceDate] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [isAddingItem, setIsAddingItem] = useState(false);

  // Calculate subtotal, discount, taxes, and total
  const subtotal = items.reduce((sum, item) => sum + item.qty * item.rate, 0);
  const totalDiscount = items.reduce((sum, item) => sum + ((item.discount || 0) / 100) * item.qty * item.rate, 0);
  const taxable = subtotal - totalDiscount;
  const cgst = taxable * (taxRate / 2);
  const sgst = taxable * (taxRate / 2);
  const total = taxable + cgst + sgst;

  // Close modal when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (modalRef.current && !modalRef.current.contains(event.target)) {
        setShowModal(false);
      }
    };
    if (showModal) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showModal]);

  const updateItem = (index, field, value) => {
    const updated = [...items];
    updated[index][field] = field === "qty" || field === "rate" || field === "discount" ? parseFloat(value) || 0 : value;
    setItems(updated);
  };

  const updateClient = (field, value) => {
    setClient((prev) => ({ ...prev, [field]: value }));
  };

  const removeItem = (index) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const openProductSelector = () => {
    setSelectedLevel(null);
    setSearchQuery("");
    setShowModal(true);
  };

  const handlePrint = () => {
    setIsPrinting(true);
    setTimeout(() => {
      const printContents = invoiceRef.current.innerHTML;
      const originalContents = document.body.innerHTML;
      
      const printWindow = window.open('', '', 'height=800,width=1000');
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Invoice ${invoiceNumber}</title>
            <style>
              @page { size: A4; margin: 10mm; }
              body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #333; line-height: 1.5; }
              .invoice-container { max-width: 800px; margin: 0 auto; padding: 20px; }
              .header { display: flex; justify-content: space-between; margin-bottom: 30px; }
              .company-info h1 { color: #2563eb; margin: 0; font-size: 24px; }
              .invoice-info { text-align: right; }
              .title { text-align: center; font-size: 20px; font-weight: bold; margin: 20px 0; border-top: 1px solid #ddd; border-bottom: 1px solid #ddd; padding: 10px 0; }
              .client-info { display: flex; justify-content: space-between; margin-bottom: 30px; }
              .bill-to, .payment-status { width: 48%; }
              table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
              th { background-color: #f3f4f6; text-align: left; padding: 10px; border: 1px solid #ddd; font-weight: 600; }
              td { padding: 10px; border: 1px solid #ddd; }
              .text-right { text-align: right; }
              .text-center { text-align: center; }
              .summary { width: 50%; margin-left: auto; border: 1px solid #ddd; padding: 15px; background-color: #f9fafb; }
              .summary-row { display: flex; justify-content: space-between; margin-bottom: 8px; }
              .total-row { border-top: 1px solid #ddd; padding-top: 10px; margin-top: 10px; font-weight: bold; color: #2563eb; }
              .footer { margin-top: 50px; text-align: center; font-size: 12px; color: #666; }
              .no-print { display: none; }
              .print-only { display: block !important; }
              .status-badge {
                display: inline-block;
                padding: 4px 10px;
                border-radius: 12px;
                font-size: 12px;
                font-weight: bold;
              }
              .status-paid { background-color: #dcfce7; color: #166534; }
              .status-unpaid { background-color: #fef9c3; color: #854d0e; }
              .status-overdue { background-color: #fee2e2; color: #991b1b; }
              .product-image { width: 50px; height: 50px; object-fit: cover; border-radius: 4px; margin-right: 10px; }
            </style>
          </head>
          <body>
            <div class="invoice-container">
              ${printContents}
              <div class="footer">
                <p>Thank you for your business!</p>
                <p>This is a computer generated invoice and does not require a signature.</p>
              </div>
            </div>
            <script>
              window.onload = function() {
                setTimeout(function() {
                  window.print();
                  window.close();
                }, 200);
              }
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
      setIsPrinting(false);
    }, 100);
  };

  const handleDownloadPDF = () => {
    // html2pdf().from(invoiceRef.current).set({
    //   margin: 10,
    //   filename: `${invoiceNumber}.pdf`,
    //   html2canvas: { scale: 2 },
    //   jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    // }).save();
    alert("PDF download functionality would work with html2pdf.js library");
  };

  const handleLevelSelect = (level) => {
    setSelectedLevel(level);
    setSearchQuery("");
  };

  const handleProductSelect = (product) => {
    setIsAddingItem(true);
    setTimeout(() => {
      setItems([...items, {
        description: `${product.name} - ${product.description}`,
        qty: 1,
        rate: product.price,
        discount: 0,
        image: product.image,
      }]);
      setShowModal(false);
      setIsAddingItem(false);
    }, 300);
  };

  const filteredProducts = allProducts.filter(p =>
    (!selectedLevel || p.level === selectedLevel) &&
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const statusColor = {
    Paid: "status-paid",
    Unpaid: "status-unpaid",
    Overdue: "status-overdue",
  };

  return (
    <div className={`min-h-screen bg-gray-50 py-10 px-4 sm:px-6 lg:px-8 font-sans text-gray-800 transition-all duration-200 ${isPrinting ? 'opacity-0' : 'opacity-100'}`}>
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-end gap-4 mb-6 no-print">
          <button 
            onClick={handlePrint} 
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 text-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5"
            disabled={isPrinting}
          >
            <Printer className="w-4 h-4" /> {isPrinting ? 'Printing...' : 'Print'}
          </button>
          <button 
            onClick={handleDownloadPDF} 
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 text-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5"
          >
            <Download className="w-4 h-4" /> Download PDF
          </button>
        </div>

        <div ref={invoiceRef} className="bg-white border border-gray-300 rounded-lg p-6 shadow-lg text-sm leading-relaxed transition-all duration-200 hover:shadow-xl">
          <div className="header">
            <div className="company-info">
              <h1 className="text-2xl font-bold text-blue-600 mb-1">{company.name}</h1>
              <p className="text-gray-600">{company.address}</p>
              <p className="text-gray-600">Email: {company.email}</p>
              <p className="text-gray-600">GST: {company.gst}</p>
            </div>
            <div className="invoice-info">
              <p className="text-sm text-gray-600 mb-1">Invoice No.</p>
              {editInvoiceNumber ? (
                <span className="flex items-center gap-2 no-print">
                  <input
                    value={invoiceNumber}
                    onChange={e => setInvoiceNumber(e.target.value)}
                    className="border rounded px-2 py-1 text-sm w-32 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  />
                  <button 
                    onClick={() => setEditInvoiceNumber(false)} 
                    className="text-green-600 hover:text-green-800 transition-colors"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => setEditInvoiceNumber(false)} 
                    className="text-red-600 hover:text-red-800 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <span className="font-bold text-gray-800">{invoiceNumber}</span>
                  <button 
                    className="no-print text-gray-400 hover:text-blue-600 transition-colors" 
                    onClick={() => setEditInvoiceNumber(true)}
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                </span>
              )}
              <p className="text-sm text-gray-600 mt-3 mb-1">Date</p>
              {editInvoiceDate ? (
                <span className="flex items-center gap-2 no-print">
                  <input
                    type="date"
                    value={invoiceDate.split('/').reverse().join('-')}
                    onChange={e => setInvoiceDate(e.target.value.split('-').reverse().join('/'))}
                    className="border rounded px-2 py-1 text-sm w-32 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  />
                  <button 
                    onClick={() => setEditInvoiceDate(false)} 
                    className="text-green-600 hover:text-green-800 transition-colors"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => setEditInvoiceDate(false)} 
                    className="text-red-600 hover:text-red-800 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <span className="text-gray-800">{invoiceDate}</span>
                  <button 
                    className="no-print text-gray-400 hover:text-blue-600 transition-colors" 
                    onClick={() => setEditInvoiceDate(true)}
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                </span>
              )}
            </div>
          </div>

          <h2 className="title bg-gradient-to-r from-blue-50 to-gray-50 py-2 rounded-lg text-blue-700">TAX INVOICE</h2>

          <div className="client-info">
            <div className="bill-to">
              <h3 className="font-semibold text-gray-700 mb-2">Bill To:</h3>
              <div className="space-y-2">
                <div className="print-only">
                  <p className="font-medium text-gray-800">{client.name}</p>
                  <p className="text-gray-600">{client.address}</p>
                  <p className="text-gray-600">Email: {client.email}</p>
                  <p className="text-gray-600">Phone: {client.phone}</p>
                  <p className="text-gray-600">GST: {client.gst}</p>
                </div>
                <div className="no-print space-y-2">
                  <input 
                    type="text" 
                    value={client.name} 
                    onChange={(e) => updateClient("name", e.target.value)} 
                    placeholder="Client Name" 
                    className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  />
                  <textarea 
                    value={client.address} 
                    onChange={(e) => updateClient("address", e.target.value)} 
                    placeholder="Client Address" 
                    className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all min-h-[80px]"
                  />
                  <input 
                    type="email" 
                    value={client.email} 
                    onChange={(e) => updateClient("email", e.target.value)} 
                    placeholder="Email" 
                    className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  />
                  <input 
                    type="text" 
                    value={client.phone} 
                    onChange={(e) => updateClient("phone", e.target.value)} 
                    placeholder="Phone Number" 
                    className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  />
                  <input 
                    type="text" 
                    value={client.gst} 
                    onChange={(e) => updateClient("gst", e.target.value)} 
                    placeholder="GST Number" 
                    className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  />
                </div>
              </div>
            </div>
            <div className="payment-status">
              <h3 className="font-semibold text-gray-700 mb-2">Payment Status:</h3>
              <div className="print-only">
                <span className={`status-badge ${statusColor[client.status]}`}>{client.status}</span>
              </div>
              <div className="no-print">
                <select
                  value={client.status}
                  onChange={(e) => updateClient("status", e.target.value)}
                  className={`text-sm font-semibold px-3 py-2 rounded ${statusColor[client.status]} w-full border focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all`}
                >
                  <option value="Paid">Paid</option>
                  <option value="Unpaid">Unpaid</option>
                  <option value="Overdue">Overdue</option>
                </select>
              </div>
              <div className="mt-4">
                <label className="block text-gray-700 font-semibold mb-1">Tax Rate (%)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step={0.01}
                  value={taxRate * 100}
                  onChange={e => setTaxRate((parseFloat(e.target.value) || 0) / 100)}
                  className="w-full border p-2 rounded no-print focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                />
                <div className="print-only">
                  <p className="text-gray-600">Tax Rate: {(taxRate * 100).toFixed(2)}%</p>
                </div>
              </div>
            </div>
          </div>

          <table className="w-full border mb-4 text-left">
            <thead className="bg-gradient-to-r from-blue-50 to-gray-50 text-gray-700 font-medium">
              <tr>
                <th className="p-3 border">Description</th>
                <th className="p-3 border text-right">Qty</th>
                <th className="p-3 border text-right">Rate (₹)</th>
                <th className="p-3 border text-right">Discount (%)</th>
                <th className="p-3 border text-right">Amount (₹)</th>
                <th className="p-3 border text-center no-print"></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, i) => {
                const amount = item.qty * item.rate * (1 - (item.discount || 0) / 100);
                return (
                  <tr key={i} className="hover:bg-gray-50 transition-colors">
                    <td className="p-3 border">
                      <div className="print-only flex items-center">
                        {item.image && <img src={item.image} alt="Product" className="product-image mr-2" />}
                        <span>{item.description}</span>
                      </div>
                      <input 
                        value={item.description} 
                        onChange={(e) => updateItem(i, "description", e.target.value)} 
                        className="w-full bg-transparent border-none outline-none no-print focus:ring-2 focus:ring-blue-500 rounded px-2 py-1 transition-all" 
                      />
                    </td>
                    <td className="p-3 border text-right">
                      <div className="print-only">{item.qty}</div>
                      <input 
                        type="number" 
                        value={item.qty} 
                        min={1} 
                        onChange={(e) => updateItem(i, "qty", e.target.value)} 
                        className="w-16 text-right bg-transparent border-none outline-none no-print focus:ring-2 focus:ring-blue-500 rounded px-2 py-1 transition-all" 
                      />
                    </td>
                    <td className="p-3 border text-right">
                      <div className="print-only">{item.rate.toFixed(2)}</div>
                      <input 
                        type="number" 
                        value={item.rate} 
                        min={0} 
                        onChange={(e) => updateItem(i, "rate", e.target.value)} 
                        className="w-20 text-right bg-transparent border-none outline-none no-print focus:ring-2 focus:ring-blue-500 rounded px-2 py-1 transition-all" 
                      />
                    </td>
                    <td className="p-3 border text-right">
                      <div className="print-only">{item.discount || 0}%</div>
                      <input 
                        type="number" 
                        value={item.discount || 0} 
                        min={0} 
                        max={100} 
                        onChange={(e) => updateItem(i, "discount", e.target.value)} 
                        className="w-16 text-right bg-transparent border-none outline-none no-print focus:ring-2 focus:ring-blue-500 rounded px-2 py-1 transition-all" 
                      />
                    </td>
                    <td className="p-3 border text-right font-medium">₹{amount.toFixed(2)}</td>
                    <td className="p-3 border text-center no-print">
                      <button 
                        onClick={() => removeItem(i)} 
                        className="text-red-600 text-xs hover:underline flex items-center gap-1 hover:text-red-800 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" /> Remove
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <button 
            onClick={openProductSelector} 
            className={`mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 text-sm no-print transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 ${isAddingItem ? 'opacity-70 cursor-not-allowed' : ''}`}
            disabled={isAddingItem}
          >
            <PlusCircle className="w-4 h-4" /> {isAddingItem ? 'Adding...' : 'Add Item'}
          </button>

          <div className="summary border border-blue-100 rounded-lg bg-gradient-to-br from-blue-50 to-gray-50 p-6 shadow-sm">
            <div className="summary-row">
              <span className="text-gray-700 font-medium">Subtotal</span>
              <span className="text-gray-800">₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span className="text-gray-700 font-medium">Discount</span>
              <span className="text-red-600">-₹{totalDiscount.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span className="text-gray-700 font-medium">Taxable Amount</span>
              <span className="text-gray-800">₹{taxable.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span className="text-gray-700 font-medium">CGST ({(taxRate * 50).toFixed(2)}%)</span>
              <span className="text-gray-800">₹{cgst.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span className="text-gray-700 font-medium">SGST ({(taxRate * 50).toFixed(2)}%)</span>
              <span className="text-gray-800">₹{sgst.toFixed(2)}</span>
            </div>
            <div className="summary-row total-row">
              <span className="font-bold">Total Amount</span>
              <span className="font-bold text-blue-600 text-lg">₹{total.toFixed(2)}</span>
            </div>
          </div>

          <div className="mt-8 text-center text-gray-500 text-sm print-only">
            <p>Thank you for your business!</p>
            <p className="mt-1">This is a computer generated invoice and does not require a signature.</p>
          </div>
        </div>
      </div>

      {/* Product Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center no-print animate-fadeIn">
          <div 
            ref={modalRef}
            className="bg-white rounded-xl p-6 w-full max-w-xl relative shadow-2xl transform transition-all duration-300 scale-95 animate-popIn"
          >
            <button 
              onClick={() => setShowModal(false)} 
              className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition-colors p-1 rounded-full hover:bg-gray-100"
            >
              <X className="w-6 h-6" />
            </button>
            {!selectedLevel ? (
              <>
                <h2 className="text-2xl font-semibold mb-6 text-gray-800">Select Product Level</h2>
                <div className="grid grid-cols-5 gap-3">
                  {[...Array(10)].map((_, i) => (
                    <button 
                      key={i} 
                      onClick={() => handleLevelSelect(i + 1)} 
                      className="bg-blue-600 text-white rounded-lg px-4 py-3 hover:bg-blue-700 transition-all duration-200 hover:shadow-md hover:-translate-y-1 flex flex-col items-center"
                    >
                      <span className="text-lg font-bold">{i + 1}</span>
                      <span className="text-xs opacity-80">Level</span>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center mb-4">
                  <button 
                    onClick={() => setSelectedLevel(null)} 
                    className="text-gray-600 hover:text-blue-600 transition-colors mr-2 flex items-center"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <h2 className="text-2xl font-semibold text-gray-800">Level {selectedLevel} Products</h2>
                </div>
                
                <div className="relative mb-4">
                  <input 
                    type="text" 
                    placeholder="Search products..." 
                    className="w-full border p-3 rounded-lg pl-10 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                    value={searchQuery} 
                    onChange={(e) => setSearchQuery(e.target.value)} 
                  />
                  <svg 
                    className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                
                <div className="grid grid-cols-1 gap-3 max-h-96 overflow-y-auto pr-2">
                  {filteredProducts.map(product => (
                    <div 
                      key={product.id} 
                      onClick={() => handleProductSelect(product)} 
                      className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer flex items-center gap-4 transition-all duration-200 hover:shadow-sm group"
                    >
                      <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                        <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-grow">
                        <p className="font-semibold text-gray-800 group-hover:text-blue-600 transition-colors">{product.name}</p>
                        <p className="text-sm text-gray-500 line-clamp-1">{product.description}</p>
                        <p className="text-blue-600 font-bold mt-1">₹{product.price}</p>
                      </div>
                      <div className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded-full">
                        Lvl {product.level}
                      </div>
                    </div>
                  ))}
                  {filteredProducts.length === 0 && (
                    <div className="text-center py-8">
                      <p className="text-gray-500">No products found</p>
                      <button 
                        onClick={() => setSearchQuery('')} 
                        className="mt-2 text-blue-600 hover:underline text-sm"
                      >
                        Clear search
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Add these styles for animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes popIn {
          0% { transform: scale(0.9); opacity: 0; }
          80% { transform: scale(1.02); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out forwards;
        }
        .animate-popIn {
          animation: popIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        }
      `}</style>
    </div>
  );
};

export default InvoiceBuilder;