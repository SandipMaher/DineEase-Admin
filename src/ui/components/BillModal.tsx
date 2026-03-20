import React from "react";
import { useEffect, useState } from "react";
import { FiX, FiPrinter } from "react-icons/fi";
import { colors } from "../../common/Colors";
import { Button } from "../components/Button"; 
import QRCodeLib from "qrcode";


export type BillData = {
  restroname: string;
  restroLogo?: string;    // ✅ restaurant logo URL
  restroAddress?: string; // ✅ restaurant address
  orderId: string;
  orderNumber?: string;   // ✅ proper bill number from backend
  tableNumber: string;
  customerName: string;
  customerPhone: string;
  paymentMode: string;
  items: {
    dishId: string;
    name?: string;
    price?: number;
    qty: number;
  }[];
  createdAt: string;
  paidAt: string;
  gstRate?: number;
  gstAmount?: number;
  totalAmount?: number;
    restroUpiId?: string;  
};

type BillModalProps = {
  billData: BillData;
  onClose: () => void;
};

export default function BillModal({ billData, onClose }: BillModalProps) {

   const [qrDataUrl, setQrDataUrl] = useState<string>("");



  const subtotal = billData.items.reduce(
    (sum, item) => sum + (item.price || 0) * item.qty,
    0
  );
  const tax = billData.gstAmount ?? 0;
  const total = billData.totalAmount ?? subtotal + tax;

    useEffect(() => {
    if (!billData.restroUpiId) return;
    const upiUrl = `upi://pay?pa=${billData.restroUpiId}&pn=${encodeURIComponent(billData.restroname)}&am=${total.toFixed(2)}&cu=INR&tn=Bill%20Payment`;
    QRCodeLib.toDataURL(upiUrl, { width: 140, margin: 1 }).then(setQrDataUrl);
  }, [billData.restroUpiId, total]);

  // ✅ Proper bill number: use orderNumber if available, else last 6 of orderId
  const billNumber = billData.orderNumber
    ? `#${billData.orderNumber}`
    : `#${billData.orderId.slice(-6).toUpperCase()}`;

  const formatTime = (iso: string) =>
    new Date(iso).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

 const handlePrint = async () => {
    const printContent = document.getElementById("bill-print-area");
    if (!printContent) return;


    const printWindow = window.open("", "_blank", "width=400,height=700");
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Bill - ${billNumber}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body {
              font-family: 'Courier New', Courier, monospace;
              font-size: 13px;
              color: #111;
              padding: 20px;
              max-width: 320px;
              margin: 0 auto;
            }
            img { object-fit: contain; display: block; margin: 0 auto; }
            @media print { body { padding: 0; } }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
          <script>
            window.onload = function() {
              window.print();
              window.onafterprint = function() { window.close(); };
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div
        className="w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
        style={{ backgroundColor: colors.white }}
      >
        {/* Modal Header */}
        <div
          className="flex justify-between items-center px-6 py-4 border-b"
          style={{ borderColor: colors.border }}
        >
          <h2 className="text-lg font-extrabold" style={{ color: colors.textPrimary }}>
            Payment Receipt
          </h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-100">
            <FiX size={20} />
          </button>
        </div>

        {/* Scrollable Bill Area */}
        <div className="overflow-y-auto max-h-[70vh] px-6 py-4">
          <div
            id="bill-print-area"
            style={{
              fontFamily: "'Courier New', monospace",
              textTransform: "uppercase",
            }}
           >
            {/* Restaurant Header */}
            <div style={{ textAlign: "center", marginBottom: 8 }}>

              {/* Logo or fallback emoji */}
              {billData.restroLogo ? (
                <img
                  src={billData.restroLogo}
                  alt="Restaurant Logo"
                  style={{ width: 72, height: 72, objectFit: "contain", margin: "0 auto 6px" }}
                />
              ) : (
                <div style={{ fontSize: 36, marginBottom: 4 }}>🍽️</div>
              )}

              {/* Restaurant Name */}
              <div style={{ fontSize: 18, letterSpacing: 2, fontWeight: 900 }}>
                {billData.restroname.toUpperCase()}
              </div>

              {/* ✅ Address */}
              {billData.restroAddress && (
                <div style={{ fontSize: 11, color: "#555", marginTop: 3, lineHeight: 1.5 }}>
                  {billData.restroAddress}
                </div>
              )}
            </div>

            <div style={{ borderTop: "1px dashed #888", margin: "8px 0" }} />

            {/* ✅ Bill Meta */}
            <div style={{ fontSize: 12, marginBottom: 4 }}>
              {[
                { label: "Bill No:", value: billNumber, bold: true },
                { label: "Table:", value: `Table ${billData.tableNumber}`, bold: true },
                { label: "Date:", value: formatTime(billData.paidAt) },
                { label: "Customer:", value: billData.customerName || "—" },
                { label: "Phone:", value: billData.customerPhone || "—" },
                { label: "Payment:", value: billData.paymentMode, bold: true, uppercase: true },
              ].map(({ label, value, bold, uppercase }) => (
                <div key={label} style={{ display: "flex", justifyContent: "space-between", marginBottom: 2 }}>
                  <span>{label}</span>
                  <span style={{ fontWeight: bold ? "bold" : "normal", textTransform: uppercase ? "uppercase" : "none" }}>
                    {value}
                  </span>
                </div>
              ))}
            </div>

            <div style={{ borderTop: "2px solid #111", margin: "8px 0" }} />

            {/* Items Header */}
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, fontWeight: "bold", marginBottom: 4, color: "#555" }}>
              <span style={{ flex: 1 }}>ITEM</span>
              <span style={{ width: 30, textAlign: "center" }}>QTY</span>
              <span style={{ width: 70, textAlign: "right" }}>AMOUNT</span>
            </div>

            <div style={{ borderTop: "1px dashed #888", margin: "4px 0" }} />

            {/* Items */}
            {billData.items.map((item, i) => (
              <div
                key={i}
                style={{ display: "flex", justifyContent: "space-between", fontSize: 12, padding: "3px 0", borderBottom: "1px dotted #eee" }}
              >
                <span style={{ flex: 1, paddingRight: 4 }}>{item.name}</span>
                <span style={{ width: 30, textAlign: "center", color: "#555" }}>×{item.qty}</span>
                <span style={{ width: 70, textAlign: "right" }}>₹{((item.price || 0) * item.qty).toFixed(2)}</span>
              </div>
            ))}

            <div style={{ borderTop: "1px dashed #888", margin: "8px 0" }} />

            {/* Totals */}
            <div style={{ fontSize: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                <span>Subtotal</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3, color: "#555" }}>
                <span>GST (5%)</span>
                <span>₹{tax.toFixed(2)}</span>
              </div>
            </div>

            <div style={{ borderTop: "2px solid #111", margin: "8px 0" }} />

            <div style={{ display: "flex", justifyContent: "space-between", fontWeight: "bold", fontSize: 15 }}>
              <span>TOTAL</span>
              <span>₹{total.toFixed(2)}</span>
            </div>

            {/* Footer */}
            <div style={{ textAlign: "center", fontSize: 11, color: "#777", marginTop: 8 }}>
              <div>Thank you for dining with us!</div>
              <div>Please visit again</div>
            </div>

              <div style={{ borderTop: "1px silid #111", margin: "8px 0" }} />


            {/* ── UPI QR CODE ── */}
{billData.restroUpiId && (
  <>
    <div style={{ borderTop: "1px dashed #888", margin: "8px 0" }} />
    <div style={{ textAlign: "center", margin: "10px 0" }}>
      <div style={{ fontSize: 11, fontWeight: "bold", marginBottom: 6 }}>
        Scan to Pay ₹{total.toFixed(2)}
      </div>
      {qrDataUrl && (
        <img
          src={qrDataUrl}
          style={{ width: 140, height: 140, display: "block", margin: "0 auto" }}
          alt="UPI QR"
        />
      )}
      <div style={{ fontSize: 10, color: "#777", marginTop: 6 }}>
        {billData.restroUpiId}
      </div>
    </div>
  </>
)}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 px-6 py-4 border-t" style={{ borderColor: colors.border }}>
          <button
            onClick={onClose}
            className="flex-1 h-11 rounded-xl font-bold border text-sm"
            style={{ borderColor: colors.border, color: colors.textPrimary }}
          >
            Close
          </button>
          <button
            onClick={handlePrint}
            className="flex-1 h-11 rounded-xl font-bold text-white text-sm flex items-center justify-center gap-2"
            style={{ backgroundColor: colors.primary }}
          >
            <FiPrinter size={16} />
            Print Bill
          </button>
        </div>
      </div>
    </div>
  );
}