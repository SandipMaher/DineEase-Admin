import React from "react";
import { useEffect, useState } from "react";
import { FiX, FiPrinter } from "react-icons/fi";
import { colors } from "../../common/Colors";
import { Button } from "../components/Button";
import QRCodeLib from "qrcode";
// import html2pdf from "html2pdf.js";
import API, { URL_PATH, FILE_BASE_URL } from "../../common/API";
import { toast } from "react-toastify";

export type BillData = {
  restroname: string;
  restroLogo?: string;
  restroAddress?: string;
  orderId: string;
  orderNumber?: string;
  tableNumber: string;
  customerName: string;
  customerPhone: string;
  customerMail?: string;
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
  const logoUrl = billData.restroLogo || "";
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  const subtotal = billData.items.reduce(
    (sum, item) => sum + (item.price || 0) * item.qty,
    0,
  );
  const tax = billData.gstAmount ?? 0;
  const total = billData.totalAmount ?? subtotal + tax;

  const handleSendEmail = async () => {
    try {
      const billElement = document.getElementById("bill-print-area");
      if (!billElement) return;

      const billHTML = billElement.innerHTML;

          // Generate bill number and other calculations
    const billNumber = billData.orderNumber
      ? `#${billData.orderNumber}`
      : `#${billData.orderId.slice(-6).toUpperCase()}`;

      const baseUrl =
  import.meta.env.VITE_FRONTEND_URL || window.location.origin;

const reviewLink = `${baseUrl}/review?orderId=${billData.orderId}`;

      const payload = {
        email: billData.customerMail,
        orderId: billData.orderId,
        subject: `Your Bill - ${billData.orderNumber || billData.orderId}`,

        // await fetch("http://localhost:5001/sendbill", {
        //   method: "POST",
        //   headers: {
        //     "Content-Type": "application/json",
        //   },
        // body: JSON.stringify({
        //   email: billData.customerMail,
        billHtml: `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8" />
<style>
body {
              font-family: 'Courier New', Courier, monospace;
              font-size: 13px;
              color: #111;
              padding: 20px;
              max-width: 280px;
              margin: 0 auto;
            }


            

  .container {
    max-width: 300px;
    margin: auto;
    background: #ffffff;
    padding: 16px;
    border-radius: 8px;
    border: 1px solid #ddd;
  }

  .center {
    text-align: center;
  }

  .title {
    font-size: 20px;
    font-weight: bold;
    letter-spacing: 2px;
  }

  .sub {
    font-size: 12px;
    color: #555;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 10px;
  }

  th {
    border-bottom: 2px solid #000;
    font-size: 12px;
    text-align: left;
    padding: 6px 0;
  }

  td {
    font-size: 12px;
    padding: 6px 0;
    border-bottom: 1px dotted #ccc;
  }

  .right {
    text-align: right;
  }

  .bold {
    font-weight: bold;
  }

  .total {
    font-size: 16px;
    font-weight: bold;
  }

  .divider {
    border-top: 1px dashed #999;
    margin: 10px 0;
  }
</style>
</head>

<body>
  <div class="container">

    <div class="center">
      <img src="${logoUrl}" width="70" style="border-radius:50%;" />
      <div class="title">${billData.restroname}</div>
      <div class="sub">${billData.restroAddress || ""}</div>
    </div>

    <div class="divider"></div>

    <table>
      <tr><td><b>Bill No:</b></td><td class="right">${billNumber}</td></tr>
      <tr><td><b>Table:</b></td><td class="right">${billData.tableNumber}</td></tr>
      <tr><td><b>Date:</b></td><td class="right">${formatTime(billData.paidAt)}</td></tr>
      <tr><td><b>Customer:</b></td><td class="right">${billData.customerName}</td></tr>
      <tr><td><b>Phone:</b></td><td class="right">${billData.customerPhone}</td></tr>
    </table>

    <div class="divider"></div>

    <table>
      <tr>
        <th>ITEM</th>
        <th class="right">RATE</th>
        <th class="right">QTY</th>
        <th class="right">AMOUNT</th>
      </tr>

      ${billData.items
        .map(
          (item) => `
        <tr>
          <td>${item.name}</td>
          <td class="right">₹${(item.price || 0).toFixed(0)}</td>
          <td class="right">${item.qty}</td>
          <td class="right">₹${((item.price || 0) * item.qty).toFixed(2)}</td>
        </tr>
      `,
        )
        .join("")}
    </table>

    <div class="divider"></div>

    <table>
      <tr>
        <td class="bold">Subtotal</td>
        <td class="right">₹${subtotal.toFixed(2)}</td>
      </tr>
      <tr>
        <td class="bold">GST (5%)</td>
        <td class="right">₹${tax.toFixed(2)}</td>
      </tr>
    </table>

    <div class="divider"></div>

    <table>
      <tr>
        <td class="total">TOTAL</td>
        <td class="right total">₹${total.toFixed(2)}</td>
      </tr>
    </table>

    <div class="divider"></div>

    <div class="left bold">
      Payment Mode: ${billData.paymentMode}
    </div>

    <div class="divider"></div>

            <div class="center">
              <div>Thank you! Visit again</div>

              <div style="text-align:center; margin-top:15px;">
  <a href="${reviewLink}" 
     style="
       display:inline-block;
       padding:10px 16px;
       background:#16a34a;
       color:white;
       text-decoration:none;
       border-radius:6px;
       font-weight:bold;
     ">
     ⭐ Give Review
  </a>
</div>

            </div>
          </div>
        </body>
        </html>
      `
    };

      await API("POST", URL_PATH.SendBill, payload);
      toast.success("Bill sent successfully ✅");
    } catch (err: any) {
      console.error(err);
      toast.error(err?.message || "Failed to send ❌");
    }
  };

  //   const handleSendEmail = async () => {
  //   try {
  //     const element = document.getElementById("bill-print-area");
  //     if (!element) return;

  //     // 🔥 calculate dynamic height
  //     const pxHeight = element.scrollHeight;
  //     const mmHeight = pxHeight * 0.284583;

  //     const pdfBlob = await html2pdf()
  //       .set({
  //         margin: 0,
  //         filename: "bill.pdf",
  //         image: { type: "jpeg", quality: 1 },
  //         html2canvas: {
  //           scale: 2,
  //           useCORS: true,
  //         },
  //         jsPDF: {
  //           unit: "mm",
  //           format: [80, mmHeight], // ✅ AUTO HEIGHT
  //         },
  //       })
  //       .from(element)
  //       .output("blob");

  //     const reader = new FileReader();
  //     reader.readAsDataURL(pdfBlob);

  //     reader.onloadend = async () => {
  //       if (!reader.result || typeof reader.result !== "string") return;

  //       const base64PDF = reader.result.split(",")[1];

  //       await fetch("http://localhost:5001/sendbill", {
  //         method: "POST",
  //         headers: {
  //           "Content-Type": "application/json",
  //         },
  //         body: JSON.stringify({
  //           email: billData.customerMail,
  //           pdf: base64PDF,
  //         }),
  //       });

  //       alert("PDF sent successfully ✅");
  //     };
  //   } catch (err) {
  //     console.error(err);
  //     alert("Failed ❌");
  //   }
  // };

  useEffect(() => {
    if (!billData.restroUpiId) return;
    const upiUrl = `upi://pay?pa=${billData.restroUpiId}&pn=${encodeURIComponent(billData.restroname)}&am=${total.toFixed(2)}&cu=INR&tn=Bill%20Payment`;
    QRCodeLib.toDataURL(upiUrl, { width: 140, margin: 1 }).then(setQrDataUrl);
  }, [billData.restroUpiId, total]);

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
              filter: grayscale(100%) contrast(300%) brightness(0.3);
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
          <h2
            className="text-lg font-extrabold"
            style={{ color: colors.textPrimary }}
          >
            Payment Receipt
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-gray-100"
          >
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
              width: "300px",
              margin: "0 auto",
            }}
          >
            {/* Restaurant Header */}
            <div style={{ textAlign: "center", marginBottom: 8 }}>
              {billData.restroLogo ? (
                <img
                  src={logoUrl || "/foodimage.jpg"}
                  className="bill-logo" // ✅ ADD THIS LINE
                  alt="Restaurant Logo"
                  onError={(e) => {
                    e.currentTarget.src = "/foodimage.jpg";
                  }}
                  style={{
                    width: 72,
                    height: 72,
                    objectFit: "contain",
                    borderRadius: "50%",
                    margin: "0 auto 6px",
                    border: "2px solid #eee",
                  }}
                />
              ) : (
                <div style={{ fontSize: 36, marginBottom: 4 }}>🍽️</div>
              )}
              <div style={{ fontSize: 18, letterSpacing: 2, fontWeight: 900 }}>
                {billData.restroname.toUpperCase()}
              </div>
              {billData.restroAddress && (
                <div
                  style={{
                    fontSize: 11,
                    color: "#555",
                    marginTop: 3,
                    lineHeight: 1.5,
                    fontWeight: 900,
                  }}
                >
                  {billData.restroAddress}
                </div>
              )}
            </div>

            <div style={{ borderTop: "1px dashed #2f2d2d", margin: "8px 0" }} />

            {/* Bill Meta — Payment removed */}
            <div style={{ fontSize: 12, marginBottom: 4, fontWeight: "bold" }}>
              {[
                { label: "Bill No:", value: billNumber, bold: true },
                {
                  label: "Table No:",
                  value: `Table ${billData.tableNumber}`,
                  bold: true,
                },
                {
                  label: "Date:",
                  value: formatTime(billData.paidAt),
                  bold: true,
                },
                {
                  label: "Customer:",
                  value: billData.customerName || "—",
                  bold: true,
                },
                {
                  label: "Phone No:",
                  value: billData.customerPhone || "—",
                  bold: true,
                },
              ].map(({ label, value, bold }) => (
                <div
                  key={label}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 2,
                  }}
                >
                  <span>{label}</span>
                  <span style={{ fontWeight: bold ? "bold" : "normal" }}>
                    {value}
                  </span>
                </div>
              ))}
            </div>

            <div style={{ borderTop: "2px solid #111", margin: "8px 0" }} />

            {/* Items Header — ITEM | RATE | QTY | AMOUNT */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 11,
                fontWeight: "bold",
                marginBottom: 4,
                color: "#555",
              }}
            >
              <span style={{ flex: 1 }}>ITEM</span>
              <span style={{ width: 45, textAlign: "right" }}>RATE</span>
              <span style={{ width: 30, textAlign: "center" }}>QTY</span>
              <span style={{ width: 70, textAlign: "right" }}>AMOUNT</span>
            </div>

            <div style={{ borderTop: "1px dashed #888", margin: "4px 0" }} />

            {/* Items */}
            {billData.items.map((item, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 12,
                  padding: "3px 0",
                  borderBottom: "1px dotted #eee",
                }}
              >
                <span style={{ flex: 1, paddingRight: 4, fontWeight: "bold" }}>
                  {item.name}
                </span>
                <span
                  style={{
                    width: 45,
                    textAlign: "right",
                    color: "#555",
                    fontWeight: "bold",
                  }}
                >
                  ₹{(item.price || 0).toFixed(0)}
                </span>
                <span
                  style={{
                    width: 30,
                    textAlign: "center",
                    color: "#555",
                    fontWeight: "bold",
                  }}
                >
                  {item.qty}
                </span>
                <span
                  style={{
                    width: 70,
                    textAlign: "right",
                    color: "#111",
                    fontWeight: 900,
                  }}
                >
                  ₹{((item.price || 0) * item.qty).toFixed(2)}
                </span>
              </div>
            ))}

            <div style={{ borderTop: "1px dashed #888", margin: "8px 0" }} />

            {/* Totals */}
            <div style={{ fontSize: 12 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 3,
                  fontWeight: "bold",
                }}
              >
                <span>Subtotal</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 3,
                  color: "#2f2d2d",
                  fontWeight: "bold",
                }}
              >
                <span>GST (5%)</span>
                <span>₹{tax.toFixed(2)}</span>
              </div>
            </div>

            <div style={{ borderTop: "2px solid #111", margin: "8px 0" }} />

            {/* Grand Total */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontWeight: "bold",
                fontSize: 15,
              }}
            >
              <span>TOTAL</span>
              <span>₹{total.toFixed(2)}</span>
            </div>

            <div style={{ borderTop: "1px dashed #888", margin: "8px 0" }} />

            {/* Payment Mode — below total */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 12,
                marginTop: 6,
                fontWeight: "bold",
              }}
            >
              <span>Payment Mode:</span>
              <span style={{ fontWeight: "bold", textTransform: "uppercase" }}>
                {billData.paymentMode}
              </span>
            </div>

            <div style={{ borderTop: "1px dashed #888", margin: "8px 0" }} />

            {/* Footer */}
            <div
              style={{
                textAlign: "center",
                fontSize: 11,
                color: "#2f2d2d",
                marginTop: 8,
                fontWeight: "bold",
              }}
            >
              <div>Thank you.visit again!</div>
            </div>

            <div style={{ borderTop: "1px silid #111", margin: "8px 0" }} />

            {/* ── UPI QR CODE ── */}
            {billData.restroUpiId && (
              <>
                <div
                  style={{ borderTop: "1px dashed #888", margin: "8px 0" }}
                />
                <div style={{ textAlign: "center", margin: "10px 0" }}>
                  {/* <div
                    style={{
                      fontSize: 11,
                      fontWeight: "bold",
                      marginBottom: 6,
                    }}
                  >
                    Scan to Pay ₹{total.toFixed(2)}
                  </div> */}
                  {qrDataUrl && (
                    <img
                      src={qrDataUrl}
                      style={{
                        width: 140,
                        height: 140,
                        display: "block",
                        margin: "0 auto",
                      }}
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
        <div
          className="flex gap-3 px-6 py-4 border-t"
          style={{ borderColor: colors.border }}
        >
          <Button
            variant="secondary"
            onClick={handleSendEmail}
            className="flex-1 h-11 rounded-xl font-bold border text-sm"
            style={{
              backgroundColor: colors.white,
              color: colors.textPrimary,
              border: "1px solid ${colors.border}",
            }}
          >
            Send Bill
          </Button>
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
