import "./ReceiptDialog.css";

import {
  Download,
  Printer,
  ReceiptText,
  X,
} from "lucide-react";
import {
  useEffect,
  useState,
} from "react";

import logo from "../../assets/images/zamz-logo.png";

import type {
  BillingRecord,
} from "./types";

export type ReceiptPaperSize =
  | "58mm"
  | "80mm"
  | "A4";

interface ReceiptDialogProps {
  record: BillingRecord;
  onClose: () => void;
}

function formatCurrency(
  value: number,
): string {
  return new Intl.NumberFormat(
    "en-IN",
    {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    },
  ).format(value);
}

function formatDateTime(
  value: string,
): string {
  if (!value) {
    return "—";
  }

  return new Intl.DateTimeFormat(
    "en-IN",
    {
      dateStyle: "medium",
      timeStyle: "short",
    },
  ).format(new Date(value));
}

function formatDuration(
  minutes: number,
): string {
  const hours =
    Math.floor(minutes / 60);

  const remainingMinutes =
    minutes % 60;

  if (hours === 0) {
    return `${remainingMinutes}m`;
  }

  if (remainingMinutes === 0) {
    return `${hours}h`;
  }

  return `${hours}h ${remainingMinutes}m`;
}

function escapeHtml(
  value: string,
): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getPageWidth(
  paperSize: ReceiptPaperSize,
): string {
  if (paperSize === "58mm") {
    return "58mm";
  }

  if (paperSize === "80mm") {
    return "80mm";
  }

  return "210mm";
}

function getContentWidth(
  paperSize: ReceiptPaperSize,
): string {
  if (paperSize === "58mm") {
    return "50mm";
  }

  if (paperSize === "80mm") {
    return "72mm";
  }

  return "170mm";
}

function buildPrintableReceipt(
  record: BillingRecord,
  paperSize: ReceiptPaperSize,
): string {
  const pageWidth =
    getPageWidth(paperSize);

  const contentWidth =
    getContentWidth(paperSize);

  const pageSize =
    paperSize === "A4"
      ? "A4"
      : `${pageWidth} auto`;

  const isThermal =
    paperSize !== "A4";

  const fontSize =
    paperSize === "58mm"
      ? "10px"
      : paperSize === "80mm"
        ? "11px"
        : "13px";

  const safeLogo =
    escapeHtml(logo);

  const safeReceiptNumber =
    escapeHtml(
      record.receiptNumber,
    );

  const safeCustomer =
    escapeHtml(
      record.customerName,
    );

  const safePc =
    escapeHtml(record.pcNumber);

  const safePaymentMethod =
    escapeHtml(
      record.paymentMethod,
    );

  const safePaymentStatus =
    escapeHtml(
      record.paymentStatus,
    );

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta
    name="viewport"
    content="width=device-width, initial-scale=1"
  />
  <title>${safeReceiptNumber}</title>
  <style>
    @page {
      size: ${pageSize};
      margin: ${isThermal ? "4mm" : "15mm"};
    }

    * {
      box-sizing: border-box;
    }

    html,
    body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      color: #111111;
      font-family:
        Arial,
        Helvetica,
        sans-serif;
      font-size: ${fontSize};
    }

    body {
      width: ${pageWidth};
      min-height: ${paperSize === "A4" ? "297mm" : "auto"};
      margin: 0 auto;
    }

    .receipt {
      width: ${contentWidth};
      margin: 0 auto;
      padding: ${paperSize === "A4" ? "14mm 0" : "2mm 0"};
    }

    .brand {
      text-align: center;
    }

    .brand img {
      width: ${paperSize === "58mm" ? "34px" : paperSize === "80mm" ? "42px" : "58px"};
      height: auto;
      object-fit: contain;
      margin-bottom: 5px;
    }

    .brand h1 {
      margin: 0;
      font-size: ${paperSize === "A4" ? "24px" : "16px"};
      letter-spacing: 0.6px;
    }

    .brand p {
      margin: 3px 0 0;
      color: #555555;
      line-height: 1.4;
    }

    .divider {
      margin: 12px 0;
      border-top: 1px dashed #777777;
    }

    .receipt-heading {
      text-align: center;
    }

    .receipt-heading strong {
      display: block;
      font-size: ${paperSize === "A4" ? "17px" : "12px"};
    }

    .receipt-heading span {
      display: block;
      margin-top: 3px;
      color: #555555;
    }

    .row {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      margin: 7px 0;
    }

    .row span:first-child {
      color: #555555;
    }

    .row strong,
    .row span:last-child {
      text-align: right;
      overflow-wrap: anywhere;
    }

    .total-row {
      margin-top: 10px;
      padding-top: 9px;
      border-top: 1px solid #222222;
      font-size: ${paperSize === "A4" ? "18px" : "13px"};
    }

    .status {
      display: inline-block;
      padding: 2px 6px;
      border: 1px solid #222222;
      border-radius: 999px;
      font-size: 0.86em;
      font-weight: 700;
      text-transform: uppercase;
    }

    .footer {
      margin-top: 15px;
      text-align: center;
      color: #444444;
      line-height: 1.5;
    }

    .footer strong {
      display: block;
      color: #111111;
    }

    @media print {
      html,
      body {
        print-color-adjust: exact;
        -webkit-print-color-adjust: exact;
      }
    }
  </style>
</head>

<body>
  <main class="receipt">
    <header class="brand">
      <img
        src="${safeLogo}"
        alt="ZAMZ Gaming logo"
      />

      <h1>ZAMZ GAMING</h1>

      <p>
        Gaming Cafe<br />
        Hyderabad, Telangana
      </p>
    </header>

    <div class="divider"></div>

    <section class="receipt-heading">
      <strong>PAYMENT RECEIPT</strong>
      <span>${safeReceiptNumber}</span>
    </section>

    <div class="divider"></div>

    <div class="row">
      <span>Bill date</span>
      <strong>${escapeHtml(formatDateTime(record.createdAt))}</strong>
    </div>

    <div class="row">
      <span>Customer</span>
      <strong>${safeCustomer}</strong>
    </div>

    <div class="row">
      <span>Gaming PC</span>
      <strong>${safePc}</strong>
    </div>

    <div class="divider"></div>

    <div class="row">
      <span>Session start</span>
      <strong>${escapeHtml(formatDateTime(record.sessionStart))}</strong>
    </div>

    <div class="row">
      <span>Session end</span>
      <strong>${escapeHtml(formatDateTime(record.sessionEnd))}</strong>
    </div>

    <div class="row">
      <span>Duration</span>
      <strong>${escapeHtml(formatDuration(record.durationMinutes))}</strong>
    </div>

    <div class="row">
      <span>Hourly rate</span>
      <strong>${escapeHtml(formatCurrency(record.hourlyRate))}</strong>
    </div>

    <div class="divider"></div>

    <div class="row">
      <span>Subtotal</span>
      <strong>${escapeHtml(formatCurrency(record.subtotal))}</strong>
    </div>

    <div class="row">
      <span>Tax / charge</span>
      <strong>${escapeHtml(formatCurrency(record.taxAmount))}</strong>
    </div>

    <div class="row">
      <span>Discount</span>
      <strong>- ${escapeHtml(formatCurrency(record.discountAmount))}</strong>
    </div>

    <div class="row total-row">
      <span>Grand total</span>
      <strong>${escapeHtml(formatCurrency(record.totalAmount))}</strong>
    </div>

    <div class="divider"></div>

    <div class="row">
      <span>Payment method</span>
      <strong>${safePaymentMethod}</strong>
    </div>

    <div class="row">
      <span>Paid amount</span>
      <strong>${escapeHtml(formatCurrency(record.paidAmount))}</strong>
    </div>

    <div class="row">
      <span>Balance</span>
      <strong>${escapeHtml(formatCurrency(record.balanceAmount))}</strong>
    </div>

    <div class="row">
      <span>Refunded</span>
      <strong>${escapeHtml(formatCurrency(record.refundAmount))}</strong>
    </div>

    <div class="row">
      <span>Payment status</span>
      <strong class="status">${safePaymentStatus}</strong>
    </div>

    <div class="row">
      <span>Payment time</span>
      <strong>${escapeHtml(formatDateTime(record.paymentTime))}</strong>
    </div>

    <footer class="footer">
      <strong>Thank you for gaming with us!</strong>
      Please visit ZAMZ Gaming again.
    </footer>
  </main>

</body>
</html>`;
}

function ReceiptDialog({
  record,
  onClose,
}: ReceiptDialogProps) {
  const [
    paperSize,
    setPaperSize,
  ] =
    useState<ReceiptPaperSize>(
      "80mm",
    );

  useEffect(() => {
    const handleKeyDown = (
      event: KeyboardEvent,
    ) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown,
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown,
      );
    };
  }, [onClose]);

  const printReceipt = () => {
    const existingFrame =
      document.getElementById(
        "zamz-receipt-print-frame",
      );

    existingFrame?.remove();

    const printFrame =
      document.createElement("iframe");

    printFrame.id =
      "zamz-receipt-print-frame";

    printFrame.setAttribute(
      "title",
      "ZAMZ receipt print frame",
    );

    printFrame.style.position = "fixed";
    printFrame.style.right = "0";
    printFrame.style.bottom = "0";
    printFrame.style.width = "0";
    printFrame.style.height = "0";
    printFrame.style.border = "0";
    printFrame.style.visibility = "hidden";

    document.body.appendChild(
      printFrame,
    );

    const frameWindow =
      printFrame.contentWindow;

    const frameDocument =
      printFrame.contentDocument;

    if (!frameWindow || !frameDocument) {
      printFrame.remove();

      window.alert(
        "The receipt could not be prepared for printing. Please try again.",
      );

      return;
    }

    frameDocument.open();
    frameDocument.write(
      buildPrintableReceipt(
        record,
        paperSize,
      ),
    );
    frameDocument.close();

    let hasPrinted = false;

    const triggerPrint = () => {
      if (hasPrinted) {
        return;
      }

      hasPrinted = true;

      window.setTimeout(() => {
        frameWindow.focus();
        frameWindow.print();

        window.setTimeout(() => {
          printFrame.remove();
        }, 1500);
      }, 250);
    };

    const images = Array.from(
      frameDocument.images,
    );

    if (images.length === 0) {
      triggerPrint();
      return;
    }

    let loadedImages = 0;

    const handleImageFinished = () => {
      loadedImages += 1;

      if (loadedImages === images.length) {
        triggerPrint();
      }
    };

    images.forEach((image) => {
      if (image.complete) {
        handleImageFinished();
        return;
      }

      image.addEventListener(
        "load",
        handleImageFinished,
        { once: true },
      );

      image.addEventListener(
        "error",
        handleImageFinished,
        { once: true },
      );
    });

    window.setTimeout(
      triggerPrint,
      2000,
    );
  };

  return (
    <div
      className="receipt-dialog-backdrop"
      role="presentation"
      onMouseDown={onClose}
    >
      <section
        className="receipt-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="receipt-dialog-title"
        onMouseDown={(event) =>
          event.stopPropagation()
        }
      >
        <header className="receipt-dialog-header">
          <div>
            <span>
              Professional receipt
            </span>

            <h2 id="receipt-dialog-title">
              {
                record.receiptNumber
              }
            </h2>

            <p>
              Review, print, reprint, or
              save this receipt as a PDF.
            </p>
          </div>

          <button
            type="button"
            className="receipt-dialog-close"
            onClick={onClose}
            aria-label="Close receipt"
          >
            <X size={19} />
          </button>
        </header>

        <div className="receipt-dialog-toolbar">
          <label>
            <span>Paper size</span>

            <select
              value={paperSize}
              onChange={(event) =>
                setPaperSize(
                  event.target
                    .value as ReceiptPaperSize,
                )
              }
            >
              <option value="58mm">
                58mm Thermal
              </option>

              <option value="80mm">
                80mm Thermal
              </option>

              <option value="A4">
                A4
              </option>
            </select>
          </label>

          <div>
            <button
              type="button"
              className="receipt-action secondary"
              onClick={printReceipt}
            >
              <Download size={17} />
              Save PDF
            </button>

            <button
              type="button"
              className="receipt-action primary"
              onClick={printReceipt}
            >
              <Printer size={17} />
              Print Receipt
            </button>
          </div>
        </div>

        <div className="receipt-preview-stage">
          <article
            className={`professional-receipt paper-${paperSize.toLowerCase()}`}
          >
            <header className="professional-receipt-brand">
              <img
                src={logo}
                alt="ZAMZ Gaming"
              />

              <h3>ZAMZ GAMING</h3>

              <p>
                Gaming Cafe
                <br />
                Hyderabad, Telangana
              </p>
            </header>

            <div className="professional-receipt-divider" />

            <div className="professional-receipt-title">
              <ReceiptText size={20} />

              <strong>
                PAYMENT RECEIPT
              </strong>

              <span>
                {
                  record.receiptNumber
                }
              </span>
            </div>

            <div className="professional-receipt-divider" />

            <dl className="professional-receipt-details">
              <div>
                <dt>Bill date</dt>
                <dd>
                  {formatDateTime(
                    record.createdAt,
                  )}
                </dd>
              </div>

              <div>
                <dt>Customer</dt>
                <dd>
                  {
                    record.customerName
                  }
                </dd>
              </div>

              <div>
                <dt>Gaming PC</dt>
                <dd>
                  {record.pcNumber}
                </dd>
              </div>
            </dl>

            <div className="professional-receipt-divider" />

            <dl className="professional-receipt-details">
              <div>
                <dt>Session start</dt>
                <dd>
                  {formatDateTime(
                    record.sessionStart,
                  )}
                </dd>
              </div>

              <div>
                <dt>Session end</dt>
                <dd>
                  {formatDateTime(
                    record.sessionEnd,
                  )}
                </dd>
              </div>

              <div>
                <dt>Duration</dt>
                <dd>
                  {formatDuration(
                    record.durationMinutes,
                  )}
                </dd>
              </div>

              <div>
                <dt>Hourly rate</dt>
                <dd>
                  {formatCurrency(
                    record.hourlyRate,
                  )}
                </dd>
              </div>
            </dl>

            <div className="professional-receipt-divider" />

            <dl className="professional-receipt-details">
              <div>
                <dt>Subtotal</dt>
                <dd>
                  {formatCurrency(
                    record.subtotal,
                  )}
                </dd>
              </div>

              <div>
                <dt>Tax / charge</dt>
                <dd>
                  {formatCurrency(
                    record.taxAmount,
                  )}
                </dd>
              </div>

              <div>
                <dt>Discount</dt>
                <dd>
                  -{" "}
                  {formatCurrency(
                    record.discountAmount,
                  )}
                </dd>
              </div>

              <div className="professional-receipt-total">
                <dt>Grand total</dt>
                <dd>
                  {formatCurrency(
                    record.totalAmount,
                  )}
                </dd>
              </div>
            </dl>

            <div className="professional-receipt-divider" />

            <dl className="professional-receipt-details">
              <div>
                <dt>Payment</dt>
                <dd>
                  {
                    record.paymentMethod
                  }
                </dd>
              </div>

              <div>
                <dt>Paid amount</dt>
                <dd>
                  {formatCurrency(
                    record.paidAmount,
                  )}
                </dd>
              </div>

              <div>
                <dt>Balance</dt>
                <dd>
                  {formatCurrency(
                    record.balanceAmount,
                  )}
                </dd>
              </div>

              <div>
                <dt>Refunded</dt>
                <dd>
                  {formatCurrency(
                    record.refundAmount,
                  )}
                </dd>
              </div>

              <div>
                <dt>Status</dt>
                <dd>
                  <span
                    className={`professional-receipt-status ${record.paymentStatus.toLowerCase().replaceAll(" ", "-")}`}
                  >
                    {
                      record.paymentStatus
                    }
                  </span>
                </dd>
              </div>

              <div>
                <dt>Payment time</dt>
                <dd>
                  {formatDateTime(
                    record.paymentTime,
                  )}
                </dd>
              </div>
            </dl>

            <footer className="professional-receipt-footer">
              <strong>
                Thank you for gaming
                with us!
              </strong>

              <span>
                Please visit ZAMZ
                Gaming again.
              </span>
            </footer>
          </article>
        </div>

        <p className="receipt-pdf-note">
          To save a PDF, select
          <strong> Save as PDF </strong>
          in the browser print window.
        </p>
      </section>
    </div>
  );
}

export default ReceiptDialog;
