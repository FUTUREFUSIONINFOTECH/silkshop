
import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Mail,
  MessageCircle,
  Printer,
  Send,
  X,
} from 'lucide-react';
import { formatINR, useBoutique } from '../context/BoutiqueContext';
import { Order } from '../types/boutique';

type PrintFormat = 'a4' | '80mm' | '58mm';
type InvoiceLanguage = 'en' | 'ta';

interface InvoiceModalProps {
  order: Order;
  onClose: () => void;
}

const translations = {
  en: {
    taxInvoice: 'Tax Invoice',
    invoice: 'Invoice',
    order: 'Order',
    date: 'Date',
    customer: 'Customer',
    billedTo: 'Billed To',
    billedBy: 'Billed By',
    staff: 'Staff',
    cashier: 'Cashier',
    mobile: 'Mobile',
    product: 'Product',
    item: 'Item',
    variant: 'Variant',
    quantity: 'Qty',
    rate: 'Rate',
    gst: 'GST',
    total: 'Total',
    subtotal: 'Subtotal',
    discount: 'Discount',
    applicableGST: 'Applicable GST',
    delivery: 'Delivery Charges',
    complimentary: 'Complimentary',
    grandTotal: 'Grand Total',
    paymentDetails: 'Payment Details',
    payment: 'Payment',
    paymentStatus: 'Payment Status',
    paymentGateway: 'Gateway',
    transaction: 'Transaction Ref',
    channel: 'Channel',
    online: 'Online Storefront',
    inStore: 'In-Store POS',
    splitPayment: 'Split Payment',
    paidVia: 'Paid via',
    changeReturned: 'Change Returned',
    thankYou: 'Thank you for shopping with',
    thankYouVisit: 'Thank you for visiting',
    exchange: 'Exchange eligible within 7 days with original tags & invoice.',
    authorized: 'Authorized computer-generated invoice',
    print: 'Print',
    whatsapp: 'WhatsApp',
    email: 'Email',
    sendInvoice: 'Send Invoice to Email',
    send: 'Send',
    sent: 'Sent',
    openMail: 'Open Mail App',
    copied: 'Invoice message copied',
    downloaded: 'Invoice downloaded',
    language: 'Invoice Language',
    english: 'English',
    tamil: 'தமிழ்',
    reference: 'Ref',
    phone: 'Phone',
    variantSeparator: '/',
    title: 'Invoice',
    onlineLabel: 'Online Storefront',
    inStoreLabel: 'In-Store POS',
  },
  ta: {
    taxInvoice: 'வரி ரசீது',
    invoice: 'ரசீது எண்',
    order: 'ஆர்டர் எண்',
    date: 'தேதி',
    customer: 'வாடிக்கையாளர்',
    billedTo: 'வாடிக்கையாளர் விவரங்கள்',
    billedBy: 'பில் வழங்கியவர்',
    staff: 'பணியாளர்',
    cashier: 'பில் வழங்கியவர்',
    mobile: 'கைபேசி',
    product: 'பொருள்',
    item: 'பொருள்',
    variant: 'வகை',
    quantity: 'அளவு',
    rate: 'விலை',
    gst: 'GST',
    total: 'தொகை',
    subtotal: 'உப மொத்தம்',
    discount: 'தள்ளுபடி',
    applicableGST: 'பொருந்தும் GST',
    delivery: 'விநியோகக் கட்டணம்',
    complimentary: 'இலவசம்',
    grandTotal: 'இறுதித் தொகை',
    paymentDetails: 'கட்டண விவரங்கள்',
    payment: 'கட்டணம்',
    paymentStatus: 'கட்டண நிலை',
    paymentGateway: 'கட்டண முறை',
    transaction: 'பரிவர்த்தனை குறிப்பு',
    channel: 'விற்பனை முறை',
    online: 'ஆன்லைன் விற்பனை',
    inStore: 'நேரடி கடை விற்பனை',
    splitPayment: 'பிரிக்கப்பட்ட கட்டணம்',
    paidVia: 'செலுத்திய முறை',
    changeReturned: 'திருப்பி வழங்கிய தொகை',
    thankYou: 'வாங்கியதற்கு நன்றி',
    thankYouVisit: 'வருகைக்கு நன்றி',
    exchange: 'அசல் டேக் மற்றும் ரசீதுடன் 7 நாட்களுக்குள் பொருளை மாற்றிக் கொள்ளலாம்.',
    authorized: 'கணினியால் உருவாக்கப்பட்ட அங்கீகரிக்கப்பட்ட ரசீது',
    print: 'அச்சிடு',
    whatsapp: 'WhatsApp',
    email: 'மின்னஞ்சல்',
    sendInvoice: 'மின்னஞ்சலுக்கு ரசீது அனுப்பவும்',
    send: 'அனுப்பு',
    sent: 'தயார்',
    openMail: 'மின்னஞ்சலைத் திற',
    copied: 'ரசீது நகலெடுக்கப்பட்டது',
    downloaded: 'ரசீது பதிவிறக்கம் செய்யப்பட்டது',
    language: 'ரசீது மொழி',
    english: 'English',
    tamil: 'தமிழ்',
    reference: 'குறிப்பு',
    phone: 'தொலைபேசி',
    variantSeparator: '/',
    title: 'ரசீது',
    onlineLabel: 'ஆன்லைன் விற்பனை',
    inStoreLabel: 'நேரடி கடை விற்பனை',
  },
};

const escapeHtml = (value: unknown): string =>
  String(value ?? '').replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return entities[char];
  });

export function InvoiceModal({ order, onClose }: InvoiceModalProps) {
  const { boutiqueInfo, notify } = useBoutique();

  const [format, setFormat] = useState<PrintFormat>('a4');
  const [language, setLanguage] = useState<InvoiceLanguage>('en');
  const [copied, setCopied] = useState(false);
  const [emailBarOpen, setEmailBarOpen] = useState(false);
  const [recipientEmail, setRecipientEmail] = useState(
    order.customerEmail || ''
  );

  const t = translations[language];

  const formattedDate = new Date(order.createdAt).toLocaleString(
    language === 'ta' ? 'ta-IN' : 'en-IN',
    {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }
  );

  const splitSummary = useMemo(() => {
    if (order.paymentMethod !== 'Split' || !order.paymentBreakdown) {
      return null;
    }

    return [
      order.paymentBreakdown.cash > 0
        ? `Cash: ${formatINR(order.paymentBreakdown.cash)}`
        : null,
      order.paymentBreakdown.card > 0
        ? `Card: ${formatINR(order.paymentBreakdown.card)}`
        : null,
      order.paymentBreakdown.upi > 0
        ? `UPI: ${formatINR(order.paymentBreakdown.upi)}`
        : null,
    ]
      .filter(Boolean)
      .join(' + ');
  }, [order.paymentMethod, order.paymentBreakdown]);

  const whatsappMessage = useMemo(() => {
    const lines = [
      `*${boutiqueInfo.name} — ${t.taxInvoice}*`,
      `${t.invoice}: ${order.invoiceNumber}`,
      `${t.order}: ${order.id}`,
      `${t.date}: ${formattedDate}`,
      `${t.customer}: ${order.customerName} (${order.customerMobile})`,
      order.staffName
        ? `${t.billedBy}: ${order.staffName}${order.staffLoginId ? ` (${order.staffLoginId})` : ''}`
        : null,
      '',
      `*${t.item}:*`,
      ...order.items.map(
        (item) =>
          `• ${item.name} (${item.size}, ${item.colour}) × ${item.quantity} — ${formatINR(item.lineTotal)}`
      ),
      '',
      `${t.subtotal}: ${formatINR(order.subtotal)}`,
      order.discount > 0
        ? `${t.discount}: -${formatINR(order.discount)}`
        : null,
      `${t.gst}: ${formatINR(order.taxAmount)}`,
      order.deliveryCharge > 0
        ? `${t.delivery}: ${formatINR(order.deliveryCharge)}`
        : null,
      `*${t.grandTotal}: ${formatINR(order.grandTotal)}*`,
      splitSummary
        ? `${t.splitPayment}: ${splitSummary}`
        : `${t.payment}: ${order.paymentMethod} (${order.paymentStatus})`,
      '',
      `${t.thankYou} ${boutiqueInfo.name}.`,
    ];

    return lines.filter((line) => line !== null).join('\n');
  }, [
    boutiqueInfo.name,
    t,
    order,
    formattedDate,
    splitSummary,
  ]);

  const whatsappUrl = `https://wa.me/91${order.customerMobile.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(whatsappMessage)}`;

  const mailtoUrl = `mailto:${encodeURIComponent(recipientEmail.trim())}?subject=${encodeURIComponent(
    `${boutiqueInfo.name} ${t.title} ${order.invoiceNumber}`
  )}&body=${encodeURIComponent(whatsappMessage.replace(/\*/g, ''))}`;

  const handleCopyWhatsApp = async () => {
    try {
      await navigator.clipboard.writeText(whatsappMessage);
      setCopied(true);
      notify(t.copied);

      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      notify('Unable to copy. Please use WhatsApp.');
    }
  };

  const handleSendEmail = (event: React.FormEvent) => {
    event.preventDefault();

    if (!recipientEmail.trim()) return;

    window.location.href = mailtoUrl;
  };

  const handlePrint = () => {
    const existingStyle = document.getElementById(
      'b360-dynamic-invoice-print'
    );
    existingStyle?.remove();

    const printStyle = document.createElement('style');
    printStyle.id = 'b360-dynamic-invoice-print';

    const pageSettings =
      format === '80mm'
        ? '@page { size: 80mm auto; margin: 3mm; }'
        : format === '58mm'
          ? '@page { size: 58mm auto; margin: 2mm; }'
          : '@page { size: A4 portrait; margin: 12mm; }';

    printStyle.textContent = `
      ${pageSettings}

      @media print {
        html, body {
          width: 100% !important;
          height: auto !important;
          min-height: 0 !important;
          margin: 0 !important;
          padding: 0 !important;
          overflow: visible !important;
          background: white !important;
        }

        body * {
          visibility: hidden !important;
        }

        #b360-printable-invoice,
        #b360-printable-invoice * {
          visibility: visible !important;
        }

        #b360-invoice-dialog {
          position: static !important;
          display: block !important;
          width: 100% !important;
          height: auto !important;
          max-height: none !important;
          padding: 0 !important;
          margin: 0 !important;
          overflow: visible !important;
          background: white !important;
        }

        #b360-invoice-dialog > div {
          display: block !important;
          width: 100% !important;
          max-width: none !important;
          height: auto !important;
          max-height: none !important;
          overflow: visible !important;
          margin: 0 !important;
          padding: 0 !important;
          border: none !important;
          border-radius: 0 !important;
          box-shadow: none !important;
          background: white !important;
        }

        #b360-invoice-toolbar,
        #b360-invoice-email,
        #b360-invoice-preview {
          display: none !important;
        }

        #b360-printable-invoice {
          position: static !important;
          display: block !important;
          width: 100% !important;
          max-width: none !important;
          min-height: 0 !important;
          height: auto !important;
          margin: 0 !important;
          padding: ${format === 'a4' ? '0' : '2mm'} !important;
          overflow: visible !important;
          border: none !important;
          border-radius: 0 !important;
          box-shadow: none !important;
          background: white !important;
          color: #111 !important;
          box-sizing: border-box !important;
        }

        #b360-printable-invoice * {
          color: #111 !important;
          box-sizing: border-box !important;
        }

        #b360-printable-invoice table {
          width: 100% !important;
          border-collapse: collapse !important;
        }

        #b360-printable-invoice tr,
        #b360-printable-invoice .invoice-footer {
          break-inside: avoid !important;
          page-break-inside: avoid !important;
        }

        #b360-printable-invoice img {
          max-width: 100% !important;
        }

        * {
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
          text-shadow: none !important;
        }
      }
    `;

    document.head.appendChild(printStyle);

    const cleanup = () => {
      printStyle.remove();
      window.removeEventListener('afterprint', cleanup);
    };

    window.addEventListener('afterprint', cleanup);

    window.print();

    // Fallback cleanup for browsers that do not fire afterprint.
    window.setTimeout(cleanup, 60000);
  };

  const handleDownloadHtml = () => {
    const rows = order.items
      .map(
        (item) => `
          <tr>
            <td>
              ${escapeHtml(item.name)}
              <br/>
              <small>${escapeHtml(item.sku)}</small>
            </td>
            <td>${escapeHtml(item.size)} / ${escapeHtml(item.colour)}</td>
            <td class="num">${item.quantity}</td>
            <td class="num">${formatINR(item.unitPrice)}</td>
            <td class="num">${item.gstRate}%</td>
            <td class="num">${formatINR(item.lineTotal)}</td>
          </tr>
        `
      )
      .join('');

    const html = `<!doctype html>
<html lang="${language === 'ta' ? 'ta' : 'en'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(order.invoiceNumber)}</title>
<style>
  * { box-sizing: border-box; }
  body {
    font-family: Arial, "Noto Sans Tamil", sans-serif;
    color: #18181b;
    max-width: 800px;
    margin: 24px auto;
    padding: 24px;
  }
  h1 { margin: 0 0 4px; }
  .muted { color: #71717a; font-size: 12px; }
  .header {
    display: flex;
    justify-content: space-between;
    gap: 20px;
    padding-bottom: 18px;
    border-bottom: 1px solid #ddd;
  }
  .section {
    padding: 18px 0;
    border-bottom: 1px solid #ddd;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    margin: 20px 0;
    font-size: 12px;
  }
  th, td {
    border-bottom: 1px solid #e4e4e7;
    padding: 10px 5px;
    text-align: left;
  }
  th.num, td.num {
    text-align: right;
    white-space: nowrap;
  }
  .totals {
    width: 280px;
    max-width: 100%;
    margin-left: auto;
    font-size: 13px;
  }
  .totals div {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 5px 0;
  }
  .grand {
    border-top: 2px solid #18181b;
    font-weight: 700;
    font-size: 17px;
    padding-top: 10px;
    margin-top: 8px;
  }
  @media print {
    body { margin: 0; padding: 0; }
    tr { break-inside: avoid; }
  }
</style>
</head>
<body>
  <div class="header">
    <div>
      <h1>${escapeHtml(boutiqueInfo.name)}</h1>
      <div class="muted">${escapeHtml(boutiqueInfo.tagline)}</div>
      <p>${escapeHtml(boutiqueInfo.address)}</p>
      <p>${escapeHtml(boutiqueInfo.cityState)}</p>
      <p>${escapeHtml(boutiqueInfo.phone)} · ${escapeHtml(boutiqueInfo.email)}</p>
      <p>GSTIN: ${escapeHtml(boutiqueInfo.gstin)}</p>
    </div>
    <div style="text-align:right">
      <strong>${t.taxInvoice}</strong>
      <p>${escapeHtml(order.invoiceNumber)}</p>
      <p>${t.date}: ${escapeHtml(formattedDate)}</p>
      <p>${t.order}: ${escapeHtml(order.id)}</p>
    </div>
  </div>

  <div class="section">
    <strong>${t.billedTo}</strong>
    <p>${escapeHtml(order.customerName)}</p>
    <p>${escapeHtml(order.customerMobile)}</p>
    <p>${escapeHtml(order.customerEmail)}</p>
    <p>${escapeHtml(order.deliveryAddress)}</p>
  </div>

  <table>
    <thead>
      <tr>
        <th>${t.product}</th>
        <th>${t.variant}</th>
        <th class="num">${t.quantity}</th>
        <th class="num">${t.rate}</th>
        <th class="num">${t.gst}</th>
        <th class="num">${t.total}</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>

  <div class="totals">
    <div><span>${t.subtotal}</span><span>${formatINR(order.subtotal)}</span></div>
    ${order.discount > 0 ? `<div><span>${t.discount}</span><span>-${formatINR(order.discount)}</span></div>` : ''}
    <div><span>${t.applicableGST}</span><span>${formatINR(order.taxAmount)}</span></div>
    <div><span>${t.delivery}</span><span>${order.deliveryCharge === 0 ? t.complimentary : formatINR(order.deliveryCharge)}</span></div>
    <div class="grand"><span>${t.grandTotal}</span><span>${formatINR(order.grandTotal)}</span></div>
  </div>

  <div class="section">
    <strong>${t.paymentDetails}</strong>
    <p>${escapeHtml(order.paymentMethod)} · ${escapeHtml(order.paymentStatus)}</p>
    ${splitSummary ? `<p>${escapeHtml(splitSummary)}</p>` : ''}
    <p>${t.transaction}: ${escapeHtml(order.txnId)}</p>
    ${order.staffName ? `<p>${t.billedBy}: ${escapeHtml(order.staffName)}</p>` : ''}
  </div>

  <p class="muted">${t.exchange}</p>
  <p class="muted">${t.authorized} · ${escapeHtml(boutiqueInfo.branchCode)}</p>
  <p style="text-align:center;margin-top:30px">${t.thankYou} ${escapeHtml(boutiqueInfo.name)}.</p>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');

    anchor.href = url;
    anchor.download = `${order.invoiceNumber}.html`;

    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    URL.revokeObjectURL(url);
    notify(`${t.downloaded}: ${order.invoiceNumber}`);
  };

  const containerWidth =
    format === '58mm'
      ? 'max-w-[270px]'
      : format === '80mm'
        ? 'max-w-[360px]'
        : 'max-w-[760px]';

  const isThermal = format !== 'a4';

  return (
    <div
      id="b360-invoice-dialog"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-2 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`${t.title} ${order.invoiceNumber}`}
    >
      <div className="b360-bg b360-border border rounded-xl w-full max-w-4xl max-h-[94vh] flex flex-col overflow-hidden shadow-2xl">

        {/* TOOLBAR */}
        <div
          id="b360-invoice-toolbar"
          className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b b360-border b360-surface shrink-0"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-mono font-semibold text-xs sm:text-sm b360-ink truncate">
              {order.invoiceNumber}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">

            {/* LANGUAGE SELECTOR */}
            <div className="flex items-center p-0.5 rounded-lg b360-surface-strong border b360-border">
              <button
                type="button"
                onClick={() => setLanguage('ta')}
                className={`px-2.5 py-1 text-xs rounded-md ${
                  language === 'ta'
                    ? 'b360-bg b360-ink shadow-sm'
                    : 'b360-muted'
                }`}
              >
                தமிழ்
              </button>

              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-2.5 py-1 text-xs rounded-md ${
                  language === 'en'
                    ? 'b360-bg b360-ink shadow-sm'
                    : 'b360-muted'
                }`}
              >
                EN
              </button>
            </div>

            {/* PAPER FORMAT */}
            <div className="flex items-center p-0.5 rounded-lg b360-surface-strong border b360-border">
              {(
                [
                  { id: 'a4', label: 'A4' },
                  { id: '80mm', label: '80mm' },
                  { id: '58mm', label: '58mm' },
                ] as const
              ).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setFormat(option.id)}
                  className={`px-2.5 py-1 text-xs rounded-md ${
                    format === option.id
                      ? 'b360-bg b360-ink shadow-sm'
                      : 'b360-muted'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>

            {/* PRINT */}
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg b360-btn-primary"
            >
              <Printer className="w-3.5 h-3.5" />
              {t.print}
            </button>

            {/* WHATSAPP */}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-emerald-600/30 text-emerald-700 hover:bg-emerald-50 whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              {t.whatsapp}
            </a>

            {/* EMAIL */}
            <button
              type="button"
              onClick={() => setEmailBarOpen((value) => !value)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border b360-border b360-ink"
            >
              <Mail className="w-3.5 h-3.5" />
              {t.email}
            </button>

            {/* DOWNLOAD */}
            <button
              type="button"
              onClick={handleDownloadHtml}
              className="p-2 rounded-lg border b360-border b360-ink"
              title="Download invoice"
            >
              <Download className="w-3.5 h-3.5" />
            </button>

            {/* COPY */}
            <button
              type="button"
              onClick={handleCopyWhatsApp}
              className="p-2 rounded-lg border b360-border b360-ink"
              title="Copy invoice message"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>

            {/* CLOSE */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close invoice"
              className="p-1.5 rounded-lg b360-muted hover:b360-ink"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* EMAIL FORM */}
        {emailBarOpen && (
          <form
            id="b360-invoice-email"
            onSubmit={handleSendEmail}
            className="px-5 py-3 border-b b360-border b360-bg flex flex-wrap items-center gap-2 text-xs shrink-0"
          >
            <span className="b360-muted font-medium">
              {t.sendInvoice}:
            </span>

            <input
              required
              type="email"
              value={recipientEmail}
              onChange={(event) => setRecipientEmail(event.target.value)}
              placeholder="customer@example.com"
              className="flex-1 min-w-[200px] px-3 py-1.5 rounded-md border b360-border b360-surface b360-ink"
            />

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md b360-btn-primary font-medium"
            >
              <Send className="w-3.5 h-3.5" />
              {t.send}
            </button>

            {recipientEmail.trim() && (
              <a
                href={mailtoUrl}
                className="px-3 py-1.5 rounded-md border b360-border b360-ink"
              >
                {t.openMail}
              </a>
            )}
          </form>
        )}

        {/* INVOICE PREVIEW */}
        <div
          id="b360-invoice-preview"
          className="flex-1 min-h-0 overflow-y-auto overflow-x-auto p-4 sm:p-8 b360-surface-strong flex justify-center items-start"
        >
          <div
            id="b360-printable-invoice"
            className={`w-full ${containerWidth} self-start shrink-0 h-auto min-h-max bg-white text-zinc-900 border border-zinc-200 shadow-sm ${
              isThermal
                ? 'p-4 font-mono text-[11px] leading-relaxed'
                : 'p-6 sm:p-10 text-sm'
            }`}
          >
            {isThermal ? (
              /* THERMAL INVOICE */
              <div>
                <div className="text-center pb-3 border-b border-dashed border-zinc-400">
                  <div className="font-bold text-sm tracking-tight">
                    {boutiqueInfo.name}
                  </div>

                  <div className="text-[10px] text-zinc-600">
                    {boutiqueInfo.address}
                  </div>

                  <div className="text-[10px] text-zinc-600">
                    {boutiqueInfo.cityState}
                  </div>

                  <div className="text-[10px] text-zinc-600">
                    {t.phone}: {boutiqueInfo.phone}
                  </div>

                  <div className="text-[10px] text-zinc-600">
                    GSTIN: {boutiqueInfo.gstin}
                  </div>

                  <div className="font-semibold pt-2">
                    {t.taxInvoice}
                  </div>
                </div>

                <div className="py-2.5 border-b border-dashed border-zinc-400 space-y-1 text-[10px]">
                  <div className="flex justify-between gap-2">
                    <span>{t.invoice}:</span>
                    <span>{order.invoiceNumber}</span>
                  </div>

                  <div className="flex justify-between gap-2">
                    <span>{t.date}:</span>
                    <span>{formattedDate}</span>
                  </div>

                  <div className="flex justify-between gap-2">
                    <span>{t.customer}:</span>
                    <span className="text-right break-words">
                      {order.customerName}
                    </span>
                  </div>

                  <div className="flex justify-between gap-2">
                    <span>{t.mobile}:</span>
                    <span>{order.customerMobile}</span>
                  </div>

                  {order.staffName && (
                    <div className="flex justify-between gap-2">
                      <span>{t.cashier}:</span>
                      <span>{order.staffName}</span>
                    </div>
                  )}
                </div>

                <div className="py-2.5 border-b border-dashed border-zinc-400 space-y-3">
                  {order.items.map((item) => (
                    <div key={`${item.productId}-${item.variantId}`}>
                      <div className="font-medium leading-snug break-words">
                        {item.name}
                      </div>

                      <div className="flex justify-between gap-2 text-[10px] text-zinc-600 tabular-nums">
                        <span className="break-words">
                          {item.size}/{item.colour} · {item.quantity} ×{' '}
                          {formatINR(item.unitPrice)}
                        </span>

                        <span className="text-zinc-900 font-medium whitespace-nowrap">
                          {formatINR(item.lineTotal)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="py-2.5 border-b border-dashed border-zinc-400 space-y-1 tabular-nums text-[10px]">
                  <div className="flex justify-between gap-2">
                    <span>{t.subtotal}</span>
                    <span>{formatINR(order.subtotal)}</span>
                  </div>

                  {order.discount > 0 && (
                    <div className="flex justify-between gap-2">
                      <span>{t.discount}</span>
                      <span>-{formatINR(order.discount)}</span>
                    </div>
                  )}

                  <div className="flex justify-between gap-2">
                    <span>{t.gst}</span>
                    <span>{formatINR(order.taxAmount)}</span>
                  </div>

                  {order.deliveryCharge > 0 && (
                    <div className="flex justify-between gap-2">
                      <span>{t.delivery}</span>
                      <span>{formatINR(order.deliveryCharge)}</span>
                    </div>
                  )}

                  <div className="flex justify-between gap-2 text-xs font-bold pt-2 border-t border-zinc-300">
                    <span>{t.grandTotal}</span>
                    <span>{formatINR(order.grandTotal)}</span>
                  </div>
                </div>

                <div className="pt-2.5 text-center text-[10px] text-zinc-600 space-y-1">
                  <div>
                    {splitSummary
                      ? `${t.splitPayment}: ${splitSummary}`
                      : `${t.paidVia} ${order.paymentMethod} (${order.paymentStatus})`}
                  </div>

                  {order.paymentBreakdown?.changeReturned &&
                    order.paymentBreakdown.changeReturned > 0 && (
                      <div>
                        {t.changeReturned}:{' '}
                        {formatINR(order.paymentBreakdown.changeReturned)}
                      </div>
                    )}

                  <div>
                    {t.reference}: {order.txnId}
                  </div>

                  <div className="pt-1 font-medium text-zinc-800">
                    {t.thankYouVisit} {boutiqueInfo.name}
                  </div>
                </div>
              </div>
            ) : (
              /* A4 INVOICE */
              <div>
                {/* HEADER */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 pb-6 border-b border-zinc-200">
                  <div className="min-w-0">
                    <div className="font-display text-2xl font-semibold tracking-tight text-zinc-900">
                      {boutiqueInfo.name}
                    </div>

                    <p className="text-xs text-zinc-500 mt-1">
                      {boutiqueInfo.tagline}
                    </p>

                    <div className="text-xs text-zinc-600 mt-3 space-y-0.5">
                      <div>{boutiqueInfo.address}</div>
                      <div>{boutiqueInfo.cityState}</div>

                      <div>
                        {boutiqueInfo.phone} · {boutiqueInfo.email}
                      </div>

                      <div className="font-mono text-[11px] pt-0.5">
                        GSTIN: {boutiqueInfo.gstin}
                      </div>
                    </div>
                  </div>

                  <div className="sm:text-right shrink-0">
                    <div className="text-xs font-medium text-zinc-500">
                      {t.taxInvoice}
                    </div>

                    <div className="font-mono text-base font-semibold mt-0.5 break-words">
                      {order.invoiceNumber}
                    </div>

                    <div className="text-xs text-zinc-600 mt-2 space-y-0.5 tabular-nums">
                      <div>
                        {t.order}: {order.id}
                      </div>

                      <div>
                        {t.date}: {formattedDate}
                      </div>

                      <div>
                        {t.channel}:{' '}
                        {order.channel === 'online' ? t.online : t.inStore}
                      </div>

                      <div>
                        {t.reference}: {order.txnId}
                      </div>
                    </div>
                  </div>
                </div>

                {/* CUSTOMER AND PAYMENT */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-b border-zinc-200 text-xs">
                  <div>
                    <div className="text-zinc-500 font-medium mb-1">
                      {t.billedTo}
                    </div>

                    <div className="text-sm font-semibold text-zinc-900">
                      {order.customerName}
                    </div>

                    <div className="text-zinc-600 mt-0.5">
                      {order.customerMobile}
                    </div>

                    {order.customerEmail && (
                      <div className="text-zinc-600 break-all">
                        {order.customerEmail}
                      </div>
                    )}

                    <div className="text-zinc-600 mt-1 break-words">
                      {order.deliveryAddress}
                    </div>
                  </div>

                  <div className="sm:text-right">
                    <div className="text-zinc-500 font-medium mb-1">
                      {t.paymentDetails}
                    </div>

                    <div className="text-sm font-semibold text-zinc-900">
                      {order.paymentMethod} · {order.paymentStatus}
                    </div>

                    {splitSummary && (
                      <div className="font-mono text-[11px] text-zinc-800 mt-0.5">
                        {splitSummary}
                      </div>
                    )}

                    {order.paymentBreakdown?.changeReturned &&
                      order.paymentBreakdown.changeReturned > 0 && (
                        <div className="text-[11px] text-emerald-700 mt-0.5">
                          {t.changeReturned}:{' '}
                          {formatINR(order.paymentBreakdown.changeReturned)}
                        </div>
                      )}

                    <div className="text-zinc-600 mt-0.5">
                      {t.paymentGateway}: {order.paymentGateway}
                    </div>

                    {order.staffName && (
                      <div className="text-zinc-600 mt-0.5">
                        {t.billedBy}: {order.staffName}
                        {order.staffLoginId
                          ? ` (${order.staffLoginId})`
                          : ''}
                      </div>
                    )}

                    <div className="text-zinc-600 mt-0.5">
                      Status: {order.status}
                    </div>
                  </div>
                </div>

                {/* PRODUCT TABLE */}
                <div className="py-4">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-zinc-200 text-zinc-500">
                        <th className="py-2.5 text-left font-medium">
                          {t.product}
                        </th>

                        <th className="py-2.5 text-left font-medium">
                          {t.variant}
                        </th>

                        <th className="py-2.5 text-right font-medium">
                          {t.quantity}
                        </th>

                        <th className="py-2.5 text-right font-medium">
                          {t.rate}
                        </th>

                        <th className="py-2.5 text-right font-medium">
                          {t.gst}
                        </th>

                        <th className="py-2.5 text-right font-medium">
                          {t.total}
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-zinc-100 tabular-nums">
                      {order.items.map((item) => (
                        <tr key={`${item.productId}-${item.variantId}`}>
                          <td className="py-3 pr-3">
                            <div className="font-medium text-zinc-900 break-words">
                              {item.name}
                            </div>

                            <div className="font-mono text-[11px] text-zinc-500">
                              {item.sku}
                            </div>
                          </td>

                          <td className="py-3 text-zinc-600">
                            {item.size} / {item.colour}
                          </td>

                          <td className="py-3 text-right">
                            {item.quantity}
                          </td>

                          <td className="py-3 text-right whitespace-nowrap">
                            {formatINR(item.unitPrice)}
                          </td>

                          <td className="py-3 text-right text-zinc-600">
                            {item.gstRate}%
                          </td>

                          <td className="py-3 text-right font-medium text-zinc-900 whitespace-nowrap">
                            {formatINR(item.lineTotal)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* TOTALS */}
                <div className="flex justify-end pt-4 border-t border-zinc-200">
                  <div className="w-full max-w-[280px] space-y-2 text-xs tabular-nums">
                    <div className="flex justify-between gap-4 text-zinc-600">
                      <span>{t.subtotal}</span>
                      <span>{formatINR(order.subtotal)}</span>
                    </div>

                    {order.discount > 0 && (
                      <div className="flex justify-between gap-4 text-emerald-700">
                        <span>
                          {t.discount}{' '}
                          {order.couponCode ? `(${order.couponCode})` : ''}
                        </span>

                        <span>-{formatINR(order.discount)}</span>
                      </div>
                    )}

                    <div className="flex justify-between gap-4 text-zinc-600">
                      <span>{t.applicableGST}</span>
                      <span>{formatINR(order.taxAmount)}</span>
                    </div>

                    <div className="flex justify-between gap-4 text-zinc-600">
                      <span>{t.delivery}</span>

                      <span>
                        {order.deliveryCharge === 0
                          ? t.complimentary
                          : formatINR(order.deliveryCharge)}
                      </span>
                    </div>

                    <div className="grand-total flex justify-between gap-4 text-base font-semibold text-zinc-900 pt-2.5 border-t border-zinc-900">
                      <span>{t.grandTotal}</span>
                      <span>{formatINR(order.grandTotal)}</span>
                    </div>
                  </div>
                </div>

                {/* FOOTER */}
                <div className="invoice-footer mt-10 pt-4 border-t border-zinc-100 flex flex-col sm:flex-row justify-between gap-2 text-[11px] text-zinc-500">
                  <span>{t.exchange}</span>

                  <span>
                    {t.authorized} · {boutiqueInfo.branchCode}
                  </span>
                </div>

                <div className="text-center mt-6 text-xs font-medium text-zinc-700">
                  {t.thankYou} {boutiqueInfo.name}!
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
