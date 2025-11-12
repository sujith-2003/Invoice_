import React, { useState, useEffect, useRef } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const BillingInvoice = () => {
  const [products, setProducts] = useState([]);
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    quantity: 1,
    price: 0,
    gstRate: 18
  });
  const [companyDetails, setCompanyDetails] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    email: '',
    phone: '',
    gstNo: '',
    panNo: ''
  });
  const [customerDetails, setCustomerDetails] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    email: '',
    phone: '',
    gstNo: ''
  });
  const [invoiceDetails, setInvoiceDetails] = useState({
    title: 'INVOICE',
    invoiceNo: '',
    invoiceDate: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  });
  const [showInvoice, setShowInvoice] = useState(false);
  const [savedInvoices, setSavedInvoices] = useState([]);
  const [currentPage, setCurrentPage] = useState(1); // Track current page (1 or 2)
  const [signatureImage, setSignatureImage] = useState(null); // State for signature image
  const invoiceRef = useRef(null);
  const fileInputRef = useRef(null); // Ref for file input

  // Generate GST number
  const generateGSTNumber = () => {
    // Generate a random GST number in Indian format: 2 digits (state code) + 10 digits (PAN) + 3 digits (entity number) + 1 letter (check digit) + 1 letter (check digit)
    const stateCode = Math.floor(Math.random() * 99).toString().padStart(2, '0');
    const panChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const panDigits = '0123456789';
    let pan = '';
    
    // Generate PAN-like format: 5 letters, 4 numbers, 1 letter
    for (let i = 0; i < 5; i++) {
      pan += panChars.charAt(Math.floor(Math.random() * panChars.length));
    }
    for (let i = 0; i < 4; i++) {
      pan += panDigits.charAt(Math.floor(Math.random() * panDigits.length));
    }
    pan += panChars.charAt(Math.floor(Math.random() * panChars.length));
    
    const entityNumber = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    const checkDigit1 = panChars.charAt(Math.floor(Math.random() * panChars.length));
    const checkDigit2 = panChars.charAt(Math.floor(Math.random() * panChars.length));
    
    return `${stateCode}${pan}${entityNumber}${checkDigit1}${checkDigit2}`;
  };

  // Load data from localStorage on component mount
  useEffect(() => {
    const savedProducts = localStorage.getItem('invoiceProducts');
    const savedCompanyDetails = localStorage.getItem('companyDetails');
    const savedInvoicesData = localStorage.getItem('savedInvoices');
    const savedSignatureImage = localStorage.getItem('signatureImage');
    
    if (savedProducts) {
      setProducts(JSON.parse(savedProducts));
    }
    
    if (savedCompanyDetails) {
      const companyData = JSON.parse(savedCompanyDetails);
      setCompanyDetails(companyData);
      
      // Generate GST number if not present
      if (!companyData.gstNo || companyData.gstNo === '') {
        setCompanyDetails(prev => ({
          ...prev,
          gstNo: generateGSTNumber()
        }));
      }
    } else {
      // Generate GST number for new company
      setCompanyDetails(prev => ({
        ...prev,
        gstNo: generateGSTNumber()
      }));
    }
    
    if (savedInvoicesData) {
      setSavedInvoices(JSON.parse(savedInvoicesData));
    }
    
    if (savedSignatureImage) {
      setSignatureImage(savedSignatureImage);
    }
    
    // Generate initial invoice number
    generateInvoiceNumber();
  }, []);

  // Save products to localStorage whenever they change
  useEffect(() => {
    if (products.length > 0) {
      localStorage.setItem('invoiceProducts', JSON.stringify(products));
    }
  }, [products]);

  // Save company details to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('companyDetails', JSON.stringify(companyDetails));
  }, [companyDetails]);

  // Save savedInvoices to localStorage whenever they change
  useEffect(() => {
    if (savedInvoices.length > 0) {
      localStorage.setItem('savedInvoices', JSON.stringify(savedInvoices));
    }
  }, [savedInvoices]);

  // Save signature image to localStorage whenever it changes
  useEffect(() => {
    if (signatureImage) {
      localStorage.setItem('signatureImage', signatureImage);
    }
  }, [signatureImage]);

  const generateInvoiceNumber = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    const invoiceNo = `INV/${year}/${month}/${day}/${random}`;
    
    setInvoiceDetails(prev => ({
      ...prev,
      invoiceNo
    }));
  };

  const handleProductChange = (e) => {
    const { name, value } = e.target;
    setProductForm(prev => ({
      ...prev,
      [name]: name === 'quantity' || name === 'price' || name === 'gstRate' 
        ? Number(value) 
        : value
    }));
  };

  const handleCompanyChange = (e) => {
    const { name, value } = e.target;
    setCompanyDetails(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCustomerChange = (e) => {
    const { name, value } = e.target;
    setCustomerDetails(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleInvoiceChange = (e) => {
    const { name, value } = e.target;
    setInvoiceDetails(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const addProduct = () => {
    if (productForm.name && productForm.price > 0) {
      const newProduct = {
        ...productForm,
        id: Date.now(),
        total: productForm.quantity * productForm.price,
        gstAmount: (productForm.quantity * productForm.price * productForm.gstRate) / 100,
        totalWithGst: productForm.quantity * productForm.price * (1 + productForm.gstRate / 100)
      };
      
      setProducts(prev => [...prev, newProduct]);
      setProductForm({
        name: '',
        description: '',
        quantity: 1,
        price: 0,
        gstRate: 18
      });
    }
  };

  const removeProduct = (id) => {
    setProducts(prev => prev.filter(product => product.id !== id));
  };

  const calculateSubtotal = () => {
    return products.reduce((sum, product) => sum + product.total, 0);
  };

  const calculateTotalGst = () => {
    return products.reduce((sum, product) => sum + product.gstAmount, 0);
  };

  const calculateGrandTotal = () => {
    return products.reduce((sum, product) => sum + product.totalWithGst, 0);
  };

  const generateInvoice = () => {
    if (products.length === 0 || !customerDetails.name) {
      alert('Please add products and customer details');
      return;
    }
    
    setShowInvoice(true);
  };

  // Handle signature image upload
  const handleSignatureUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSignatureImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Trigger file input click
  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  // Clear signature image
  const clearSignature = () => {
    setSignatureImage(null);
    localStorage.removeItem('signatureImage');
  };

  const downloadPDF = async () => {
    if (!invoiceRef.current) return;
    
    try {
      // Create a clone of invoice element to avoid modifying original
      const element = invoiceRef.current.cloneNode(true);
      
      // Apply inline styles to avoid CSS parsing issues
      element.style.width = '210mm';
      element.style.padding = '20px';
      element.style.backgroundColor = '#ffffff';
      element.style.color = '#000000';
      element.style.fontFamily = 'Arial, sans-serif';
      element.style.fontSize = '12px';
      element.style.lineHeight = '1.4';
      
      // Apply styles to all child elements with proper text alignment
      const allElements = element.querySelectorAll('*');
      allElements.forEach(el => {
        el.style.color = '#000000';
        el.style.backgroundColor = '#ffffff';
        el.style.fontFamily = 'Arial, sans-serif';
        
        // Handle table elements specifically
        if (el.tagName === 'TABLE') {
          el.style.width = '100%';
          el.style.borderCollapse = 'collapse';
          el.style.marginBottom = '20px';
        }
        
        if (el.tagName === 'TH' || el.tagName === 'TD') {
          el.style.padding = '8px';
          el.style.border = '1px solid #ddd';
          el.style.verticalAlign = 'top';
        }
        
        if (el.tagName === 'TH') {
          el.style.backgroundColor = '#f2f2f2';
          el.style.fontWeight = 'bold';
          el.style.textAlign = 'left';
        }
        
        // Handle text alignment based on classes
        if (el.classList.contains('text-right')) {
          el.style.textAlign = 'right';
        }
        
        if (el.classList.contains('text-center')) {
          el.style.textAlign = 'center';
        }
        
        if (el.classList.contains('text-left')) {
          el.style.textAlign = 'left';
        }
        
        // Handle font sizes
        if (el.classList.contains('text-xs')) {
          el.style.fontSize = '10px';
        }
        
        if (el.classList.contains('text-sm')) {
          el.style.fontSize = '12px';
        }
        
        if (el.classList.contains('text-lg')) {
          el.style.fontSize = '16px';
        }
        
        if (el.classList.contains('text-xl')) {
          el.style.fontSize = '18px';
        }
        
        if (el.classList.contains('text-2xl')) {
          el.style.fontSize = '20px';
        }
        
        if (el.classList.contains('text-3xl')) {
          el.style.fontSize = '24px';
        }
        
        // Handle font weights
        if (el.classList.contains('font-medium')) {
          el.style.fontWeight = '500';
        }
        
        if (el.classList.contains('font-semibold')) {
          el.style.fontWeight = '600';
        }
        
        if (el.classList.contains('font-bold')) {
          el.style.fontWeight = '700';
        }
        
        // Handle specific elements
        if (el.classList.contains('uppercase')) {
          el.style.textTransform = 'uppercase';
        }
        
        if (el.classList.contains('tracking-wider')) {
          el.style.letterSpacing = '0.05em';
        }
        
        // Handle divs with specific classes
        if (el.classList.contains('flex')) {
          el.style.display = 'flex';
        }
        
        if (el.classList.contains('justify-between')) {
          el.style.justifyContent = 'space-between';
        }
        
        if (el.classList.contains('justify-end')) {
          el.style.justifyContent = 'flex-end';
        }
        
        if (el.classList.contains('items-start')) {
          el.style.alignItems = 'flex-start';
        }
        
        if (el.classList.contains('text-center')) {
          el.style.textAlign = 'center';
        }
      });
      
      // Temporarily append cloned element to body
      document.body.appendChild(element);
      
      const canvas = await html2canvas(element, {
        scale: 2,
        logging: false,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        // Ignore unsupported CSS features
        ignoreElements: (element) => {
          return element.tagName === 'LINK' || 
                 (element.tagName === 'STYLE' && element.innerHTML.includes('oklch'));
        }
      });
      
      // Remove the cloned element
      document.body.removeChild(element);
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      const imgX = (pdfWidth - imgWidth * ratio) / 2;
      const imgY = 0;
      
      pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
      pdf.save(`Invoice_${invoiceDetails.invoiceNo}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    }
  };

  const printInvoice = () => {
    if (!invoiceRef.current) return;
    
    const printContent = invoiceRef.current.innerHTML;
    const originalContent = document.body.innerHTML;
    
    document.body.innerHTML = printContent;
    window.print();
    document.body.innerHTML = originalContent;
    
    // Re-render the component after printing
    setShowInvoice(false);
    setTimeout(() => setShowInvoice(true), 100);
  };

  const saveInvoice = () => {
    const invoice = {
      id: Date.now(),
      invoiceNo: invoiceDetails.invoiceNo,
      date: invoiceDetails.invoiceDate,
      customerName: customerDetails.name,
      total: calculateGrandTotal(),
      products: products,
      companyDetails: companyDetails,
      customerDetails: customerDetails,
      invoiceDetails: invoiceDetails,
      signatureImage: signatureImage // Include signature image in saved invoice
    };
    
    setSavedInvoices(prev => [...prev, invoice]);
    alert('Invoice saved successfully!');
  };

  const loadInvoice = (invoice) => {
    setProducts(invoice.products);
    setCompanyDetails(invoice.companyDetails);
    setCustomerDetails(invoice.customerDetails);
    setInvoiceDetails(invoice.invoiceDetails);
    setSignatureImage(invoice.signatureImage || null); // Load signature image if available
    setShowInvoice(true);
    setCurrentPage(2); // Switch to page 2 when loading an invoice
  };

  const clearForm = () => {
    setProducts([]);
    setCustomerDetails({
      name: '',
      address: '',
      city: '',
      state: '',
      pincode: '',
      email: '',
      phone: '',
      gstNo: ''
    });
    generateInvoiceNumber();
    setShowInvoice(false);
  };

  const regenerateGSTNumber = () => {
    setCompanyDetails(prev => ({
      ...prev,
      gstNo: generateGSTNumber()
    }));
  };

  const goToNextPage = () => {
    // Validate page 1 before proceeding
    if (currentPage === 1) {
      if (!companyDetails.name || !customerDetails.name) {
        alert('Please fill in all required company and customer details');
        return;
      }
    }
    setCurrentPage(2);
  };

  const goToPreviousPage = () => {
    setCurrentPage(1);
  };

  // New function to handle back to edit
  const backToEdit = () => {
    setShowInvoice(false);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">Billing Invoice System</h1>
        
        {/* Page Navigation */}
        <div className="flex justify-center mb-6">
          <div className="flex space-x-2">
            <button
              onClick={() => setCurrentPage(1)}
              className={`px-4 py-2 rounded-md ${currentPage === 1 ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700'}`}
            >
              Page 1: Details
            </button>
            <button
              onClick={() => currentPage === 1 ? goToNextPage() : setCurrentPage(2)}
              className={`px-4 py-2 rounded-md ${currentPage === 2 ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700'}`}
            >
              Page 2: Products & Invoice
            </button>
          </div>
        </div>
        
        {/* Page 1: Company Details, Customer Details, Invoice Details */}
        {currentPage === 1 && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {/* Company Details */}
              <div>
                <h2 className="text-xl font-semibold mb-4 text-gray-700">Company Details</h2>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
                    <input
                      type="text"
                      name="name"
                      placeholder="Company Name"
                      value={companyDetails.name}
                      onChange={handleCompanyChange}
                      className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                    <input
                      type="text"
                      name="address"
                      placeholder="Address"
                      value={companyDetails.address}
                      onChange={handleCompanyChange}
                      className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                      <input
                        type="text"
                        name="city"
                        placeholder="City"
                        value={companyDetails.city}
                        onChange={handleCompanyChange}
                        className="p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                      <input
                        type="text"
                        name="state"
                        placeholder="State"
                        value={companyDetails.state}
                        onChange={handleCompanyChange}
                        className="p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Pincode</label>
                      <input
                        type="text"
                        name="pincode"
                        placeholder="Pincode"
                        value={companyDetails.pincode}
                        onChange={handleCompanyChange}
                        className="p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">GST No.</label>
                      <div className="flex">
                        <input
                          type="text"
                          name="gstNo"
                          placeholder="GST No."
                          value={companyDetails.gstNo}
                          onChange={handleCompanyChange}
                          className="flex-1 p-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <button
                          onClick={regenerateGSTNumber}
                          className="px-3 py-2 bg-blue-500 text-white rounded-r-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          title="Generate GST Number"
                        >
                          Gen
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                      <input
                        type="email"
                        name="email"
                        placeholder="Email"
                        value={companyDetails.email}
                        onChange={handleCompanyChange}
                        className="p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                      <input
                        type="tel"
                        name="phone"
                        placeholder="Phone"
                        value={companyDetails.phone}
                        onChange={handleCompanyChange}
                        className="p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
                      />
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Customer Details */}
              <div>
                <h2 className="text-xl font-semibold mb-4 text-gray-700">Customer Details</h2>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Customer Name</label>
                    <input
                      type="text"
                      name="name"
                      placeholder="Customer Name"
                      value={customerDetails.name}
                      onChange={handleCustomerChange}
                      className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                    <input
                      type="text"
                      name="address"
                      placeholder="Address"
                      value={customerDetails.address}
                      onChange={handleCustomerChange}
                      className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                      <input
                        type="text"
                        name="city"
                        placeholder="City"
                        value={customerDetails.city}
                        onChange={handleCustomerChange}
                        className="p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                      <input
                        type="text"
                        name="state"
                        placeholder="State"
                        value={customerDetails.state}
                        onChange={handleCustomerChange}
                        className="p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Pincode</label>
                      <input
                        type="text"
                        name="pincode"
                        placeholder="Pincode"
                        value={customerDetails.pincode}
                        onChange={handleCustomerChange}
                        className="p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">GST No.</label>
                      <input
                        type="text"
                        name="gstNo"
                        placeholder="GST No."
                        value={customerDetails.gstNo}
                        onChange={handleCustomerChange}
                        className="p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                      <input
                        type="email"
                        name="email"
                        placeholder="Email"
                        value={customerDetails.email}
                        onChange={handleCustomerChange}
                        className="p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                      <input
                        type="tel"
                        name="phone"
                        placeholder="Phone"
                        value={customerDetails.phone}
                        onChange={handleCustomerChange}
                        className="p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Invoice Details */}
            <div className="mb-6">
              <h2 className="text-xl font-semibold mb-4 text-gray-700">Invoice Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                  <input
                    type="text"
                    name="title"
                    value={invoiceDetails.title}
                    onChange={handleInvoiceChange}
                    className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Invoice No.</label>
                  <div className="flex">
                    <input
                      type="text"
                      name="invoiceNo"
                      value={invoiceDetails.invoiceNo}
                      onChange={handleInvoiceChange}
                      className="flex-1 p-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      onClick={generateInvoiceNumber}
                      className="px-3 py-2 bg-blue-500 text-white rounded-r-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      Gen
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Invoice Date</label>
                  <input
                    type="date"
                    name="invoiceDate"
                    value={invoiceDetails.invoiceDate}
                    onChange={handleInvoiceChange}
                    className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                  <input
                    type="date"
                    name="dueDate"
                    value={invoiceDetails.dueDate}
                    onChange={handleInvoiceChange}
                    className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
            
            {/* Navigation Button */}
            <div className="flex justify-end">
              <button
                onClick={goToNextPage}
                className="px-6 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                Next Page: Add Products
              </button>
            </div>
          </div>
        )}
        
        {/* Page 2: Add Product, Products, Invoice Preview */}
        {currentPage === 2 && (
          <div>
            {!showInvoice ? (
              <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                {/* Product Form */}
                <div className="mb-6">
                  <h2 className="text-xl font-semibold mb-4 text-gray-700">Add Product</h2>
                  <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
                    <input
                      type="text"
                      name="name"
                      placeholder="Product Name"
                      value={productForm.name}
                      onChange={handleProductChange}
                      className="p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="text"
                      name="description"
                      placeholder="Description"
                      value={productForm.description}
                      onChange={handleProductChange}
                      className="p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="number"
                      name="quantity"
                      placeholder="Qty"
                      min="1"
                      value={productForm.quantity}
                      onChange={handleProductChange}
                      className="p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="number"
                      name="price"
                      placeholder="Price"
                      min="0"
                      step="0.01"
                      value={productForm.price}
                      onChange={handleProductChange}
                      className="p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <select
                      name="gstRate"
                      value={productForm.gstRate}
                      onChange={handleProductChange}
                      className="p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="0">GST 0%</option>
                      <option value="5">GST 5%</option>
                      <option value="12">GST 12%</option>
                      <option value="18">GST 18%</option>
                      <option value="28">GST 28%</option>
                    </select>
                    <button
                      onClick={addProduct}
                      className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                      Add Product
                    </button>
                  </div>
                </div>
                
                {/* Products List */}
                <div className="mb-6">
                  <h2 className="text-xl font-semibold mb-4 text-gray-700">Products</h2>
                  {products.length === 0 ? (
                    <p className="text-gray-500 italic">No products added yet</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Qty</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">GST</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {products.map(product => (
                            <tr key={product.id}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{product.name}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.description}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.quantity}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">₹{product.price.toFixed(2)}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.gstRate}%</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">₹{product.totalWithGst.toFixed(2)}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <button
                                  onClick={() => removeProduct(product.id)}
                                  className="text-red-600 hover:text-red-900"
                                >
                                  Remove
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot className="bg-gray-50">
                          <tr>
                            <td colSpan="4" className="px-6 py-4 text-sm font-medium text-gray-900 text-right">Subtotal:</td>
                            <td colSpan="2" className="px-6 py-4 text-sm text-gray-900">₹{calculateSubtotal().toFixed(2)}</td>
                            <td></td>
                          </tr>
                          <tr>
                            <td colSpan="4" className="px-6 py-4 text-sm font-medium text-gray-900 text-right">GST Total:</td>
                            <td colSpan="2" className="px-6 py-4 text-sm text-gray-900">₹{calculateTotalGst().toFixed(2)}</td>
                            <td></td>
                          </tr>
                          <tr>
                            <td colSpan="4" className="px-6 py-4 text-sm font-bold text-gray-900 text-right">Grand Total:</td>
                            <td colSpan="2" className="px-6 py-4 text-sm font-bold text-gray-900">₹{calculateGrandTotal().toFixed(2)}</td>
                            <td></td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  )}
                </div>
                
                {/* Signature Upload Section */}
                <div className="mb-6">
                  <h2 className="text-xl font-semibold mb-4 text-gray-700">Signature</h2>
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={triggerFileInput}
                      className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      Upload Signature
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleSignatureUpload}
                      className="hidden"
                    />
                    {signatureImage && (
                      <button
                        onClick={clearSignature}
                        className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500"
                      >
                        Clear Signature
                      </button>
                    )}
                  </div>
                  {signatureImage && (
                    <div className="mt-4">
                      <img
                        src={signatureImage}
                        alt="Signature"
                        className="h-20 border border-gray-300 rounded"
                      />
                    </div>
                  )}
                </div>
                
                {/* Action Buttons */}
                <div className="flex justify-between">
                  <button
                    onClick={goToPreviousPage}
                    className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500"
                  >
                    Previous Page
                  </button>
                  <button
                    onClick={generateInvoice}
                    className="px-6 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    Generate Invoice
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <div className="flex justify-between mb-4">
                  <button
                    onClick={backToEdit}
                    className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500"
                  >
                    Back to Edit
                  </button>
                  <div className="space-x-2">
                    <button
                      onClick={saveInvoice}
                      className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                      Save Invoice
                    </button>
                    <button
                      onClick={downloadPDF}
                      className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      Download PDF
                    </button>
                    <button
                      onClick={printInvoice}
                      className="px-4 py-2 bg-purple-500 text-white rounded-md hover:bg-purple-600 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      Print
                    </button>
                  </div>
                </div>
                
                {/* Invoice Preview */}
                <div ref={invoiceRef} className="p-8 border border-gray-200" style={{ backgroundColor: '#ffffff', color: '#000000' }}>
                  {/* Invoice Header */}
                  <div className="flex justify-between items-start mb-8" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <h1 className="text-2xl font-bold" style={{ color: '#000000', fontSize: '24px', fontWeight: '700' }}>{invoiceDetails.title}</h1>
                      <div className="mt-2" style={{ marginTop: '8px' }}>
                        <p className="text-sm" style={{ color: '#000000', fontSize: '14px' }}>Invoice No: {invoiceDetails.invoiceNo}</p>
                        <p className="text-sm" style={{ color: '#000000', fontSize: '14px' }}>Date: {invoiceDetails.invoiceDate}</p>
                        <p className="text-sm" style={{ color: '#000000', fontSize: '14px' }}>Due Date: {invoiceDetails.dueDate}</p>
                      </div>
                    </div>
                    <div className="text-right" style={{ textAlign: 'right' }}>
                      <h3 className="text-lg font-semibold mb-2" style={{ color: '#000000', fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>Company Details</h3>
                      <h2 className="text-xl font-bold" style={{ color: '#000000', fontSize: '20px', fontWeight: '700' }}>{companyDetails.name}</h2>
                      <p className="text-sm" style={{ color: '#000000', fontSize: '14px' }}>{companyDetails.address}</p>
                      <p className="text-sm" style={{ color: '#000000', fontSize: '14px' }}>{companyDetails.city}, {companyDetails.state} - {companyDetails.pincode}</p>
                      <p className="text-sm" style={{ color: '#000000', fontSize: '14px' }}>Email: {companyDetails.email}</p>
                      <p className="text-sm" style={{ color: '#000000', fontSize: '14px' }}>Phone: {companyDetails.phone}</p>
                      {companyDetails.gstNo && <p className="text-sm" style={{ color: '#000000', fontSize: '14px' }}>GST No: {companyDetails.gstNo}</p>}
                    </div>
                  </div>
                  
                  {/* Bill To Section */}
                  <div className="mb-8" style={{ marginBottom: '32px' }}>
                    <h3 className="text-lg font-semibold mb-2" style={{ color: '#000000', fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>Customer Details</h3>
                    <div>
                      <p className="text-sm" style={{ color: '#000000', fontSize: '14px' }}>{customerDetails.name}</p>
                      <p className="text-sm" style={{ color: '#000000', fontSize: '14px' }}>{customerDetails.address}</p>
                      <p className="text-sm" style={{ color: '#000000', fontSize: '14px' }}>{customerDetails.city}, {customerDetails.state} - {customerDetails.pincode}</p>
                      <p className="text-sm" style={{ color: '#000000', fontSize: '14px' }}>Email: {customerDetails.email}</p>
                      <p className="text-sm" style={{ color: '#000000', fontSize: '14px' }}>Phone: {customerDetails.phone}</p>
                      {customerDetails.gstNo && <p className="text-sm" style={{ color: '#000000', fontSize: '14px' }}>GST No: {customerDetails.gstNo}</p>}
                    </div>
                  </div>
                  
                  {/* Products Table */}
                  <div className="mb-8" style={{ marginBottom: '32px' }}>
                    <table className="min-w-full divide-y" style={{ width: '100%', borderCollapse: 'collapse', borderColor: '#e5e7eb', borderBottom: '1px solid #e5e7eb' }}>
                      <thead style={{ backgroundColor: '#f9fafb' }}>
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wider" style={{ color: '#000000', fontSize: '12px', fontWeight: '500', textAlign: 'left', padding: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Product</th>
                          <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wider" style={{ color: '#000000', fontSize: '12px', fontWeight: '500', textAlign: 'left', padding: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Description</th>
                          <th className="px-4 py-2 text-center text-xs font-medium uppercase tracking-wider" style={{ color: '#000000', fontSize: '12px', fontWeight: '500', textAlign: 'center', padding: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Qty</th>
                          <th className="px-4 py-2 text-right text-xs font-medium uppercase tracking-wider" style={{ color: '#000000', fontSize: '12px', fontWeight: '500', textAlign: 'right', padding: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Price</th>
                          <th className="px-4 py-2 text-right text-xs font-medium uppercase tracking-wider" style={{ color: '#000000', fontSize: '12px', fontWeight: '500', textAlign: 'right', padding: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>GST</th>
                          <th className="px-4 py-2 text-right text-xs font-medium uppercase tracking-wider" style={{ color: '#000000', fontSize: '12px', fontWeight: '500', textAlign: 'right', padding: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y" style={{ borderBottom: '1px solid #e5e7eb' }}>
                        {products.map(product => (
                          <tr key={product.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                            <td className="px-4 py-2 text-sm font-medium" style={{ color: '#000000', fontSize: '14px', fontWeight: '500', padding: '8px' }}>{product.name}</td>
                            <td className="px-4 py-2 text-sm" style={{ color: '#000000', fontSize: '14px', padding: '8px' }}>{product.description}</td>
                            <td className="px-4 py-2 text-sm text-center" style={{ color: '#000000', fontSize: '14px', textAlign: 'center', padding: '8px' }}>{product.quantity}</td>
                            <td className="px-4 py-2 text-sm text-right" style={{ color: '#000000', fontSize: '14px', textAlign: 'right', padding: '8px' }}>₹{product.price.toFixed(2)}</td>
                            <td className="px-4 py-2 text-sm text-right" style={{ color: '#000000', fontSize: '14px', textAlign: 'right', padding: '8px' }}>{product.gstRate}%</td>
                            <td className="px-4 py-2 text-sm text-right" style={{ color: '#000000', fontSize: '14px', textAlign: 'right', padding: '8px' }}>₹{product.totalWithGst.toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot style={{ backgroundColor: '#f9fafb' }}>
                        <tr>
                          <td colSpan="4" className="px-4 py-2 text-sm font-medium text-right" style={{ color: '#000000', fontSize: '14px', fontWeight: '500', textAlign: 'right', padding: '8px' }}>Subtotal:</td>
                          <td colSpan="2" className="px-4 py-2 text-sm text-right" style={{ color: '#000000', fontSize: '14px', textAlign: 'right', padding: '8px' }}>₹{calculateSubtotal().toFixed(2)}</td>
                        </tr>
                        <tr>
                          <td colSpan="4" className="px-4 py-2 text-sm font-medium text-right" style={{ color: '#000000', fontSize: '14px', fontWeight: '500', textAlign: 'right', padding: '8px' }}>GST Total:</td>
                          <td colSpan="2" className="px-4 py-2 text-sm text-right" style={{ color: '#000000', fontSize: '14px', textAlign: 'right', padding: '8px' }}>₹{calculateTotalGst().toFixed(2)}</td>
                        </tr>
                        <tr>
                          <td colSpan="4" className="px-4 py-2 text-sm font-bold text-right" style={{ color: '#000000', fontSize: '14px', fontWeight: '700', textAlign: 'right', padding: '8px' }}>Grand Total:</td>
                          <td colSpan="2" className="px-4 py-2 text-sm font-bold text-right" style={{ color: '#000000', fontSize: '14px', fontWeight: '700', textAlign: 'right', padding: '8px' }}>₹{calculateGrandTotal().toFixed(2)}</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                  
                  {/* Terms and Conditions */}
                  <div className="mb-8" style={{ marginBottom: '32px' }}>
                    <h3 className="text-lg font-semibold mb-2" style={{ color: '#000000', fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>Terms and Conditions</h3>
                    <p className="text-sm" style={{ color: '#000000', fontSize: '14px' }}>
                      1. Payment is due within 30 days from date of invoice.<br />
                      2. Late payment is subject to a 2% monthly interest charge.<br />
                      3. Goods once sold will not be taken back or exchanged.<br />
                      4. Subject to {companyDetails.city} jurisdiction.
                    </p>
                  </div>
                  
                  {/* Signature */}
                  <div className="flex justify-end" style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <div className="text-center" style={{ textAlign: 'center' }}>
                      <p className="text-sm mb-2" style={{ color: '#000000', fontSize: '14px', marginBottom: '8px' }}>Authorized Signature</p>
                      {signatureImage ? (
                        <img 
                          src={signatureImage} 
                          alt="Signature" 
                          style={{ maxWidth: '200px', maxHeight: '80px' }}
                        />
                      ) : (
                        <div className="w-48 h-0.5" style={{ width: '192px', height: '2px', backgroundColor: '#9ca3af' }}></div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
        
        {/* Saved Invoices */}
        {savedInvoices.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-700">Saved Invoices</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Invoice No</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {savedInvoices.map(invoice => (
                    <tr key={invoice.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{invoice.invoiceNo}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{invoice.date}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{invoice.customerName}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">₹{invoice.total.toFixed(2)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => loadInvoice(invoice)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          Load
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BillingInvoice;