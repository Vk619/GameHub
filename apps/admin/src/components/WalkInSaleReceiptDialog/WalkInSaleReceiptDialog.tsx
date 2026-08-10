import {
  useMemo,
  useRef,
  type MouseEvent,
} from "react";

import { jsPDF } from "jspdf";

import {
  CheckCircle2,
  CircleAlert,
  Download,
  Printer,
  ReceiptText,
  X,
} from "lucide-react";

import type { WalkInSale } from "../../types/WalkInSale";

import "./WalkInSaleReceiptDialog.css";

interface WalkInSaleReceiptDialogProps {
  sale: WalkInSale;
  onClose: () => void;
}

function WalkInSaleReceiptDialog({
  sale,
  onClose,
}: WalkInSaleReceiptDialogProps) {
  const receiptRef =
    useRef<HTMLDivElement | null>(null);

  const createdAt = useMemo(() => {
    return sale.createdAt instanceof Date
      ? sale.createdAt
      : new Date(sale.createdAt);
  }, [sale.createdAt]);

  const formattedDate = useMemo(() => {
    return new Intl.DateTimeFormat(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      },
    ).format(createdAt);
  }, [createdAt]);

  const formattedTime = useMemo(() => {
    return new Intl.DateTimeFormat(
      "en-IN",
      {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      },
    ).format(createdAt);
  }, [createdAt]);

  const totalQuantity = useMemo(() => {
    return sale.items.reduce(
      (total, item) =>
        total + item.quantity,
      0,
    );
  }, [sale.items]);

  function formatCurrency(
    amount: number,
  ): string {
    return new Intl.NumberFormat(
      "en-IN",
      {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      },
    ).format(amount);
  }

  function formatPdfCurrency(
    amount: number,
  ): string {
    return `Rs. ${new Intl.NumberFormat(
      "en-IN",
      {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      },
    ).format(amount)}`;
  }

  function createPdfFilename(): string {
    const safeBillNumber =
      sale.billNumber.replace(
        /[^a-zA-Z0-9-_]/g,
        "-",
      );

    return `ZAMZ-Gaming-Receipt-${safeBillNumber}.pdf`;
  }

  /* =====================================
     DIRECT PDF DOWNLOAD
  ===================================== */

  function downloadReceiptPdf() {
    const pageWidth = 80;

    const margin = 6;

    const contentWidth =
      pageWidth - margin * 2;

    const estimatedHeight =
      125 + sale.items.length * 12;

    const pageHeight = Math.max(
      160,
      estimatedHeight,
    );

    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: [
        pageWidth,
        pageHeight,
      ],
    });

    let currentY = 9;

    function drawDivider() {
      pdf.setDrawColor(150);
      pdf.setLineDashPattern(
        [1.2, 1.2],
        0,
      );

      pdf.line(
        margin,
        currentY,
        pageWidth - margin,
        currentY,
      );

      pdf.setLineDashPattern(
        [],
        0,
      );

      currentY += 5;
    }

    function drawInformationRow(
      label: string,
      value: string,
    ) {
      pdf.setFont(
        "helvetica",
        "normal",
      );

      pdf.setFontSize(8);

      pdf.setTextColor(90);

      pdf.text(
        label,
        margin,
        currentY,
      );

      pdf.setFont(
        "helvetica",
        "bold",
      );

      pdf.setTextColor(20);

      const wrappedValue =
        pdf.splitTextToSize(
          value,
          contentWidth * 0.58,
        );

      pdf.text(
        wrappedValue,
        pageWidth - margin,
        currentY,
        {
          align: "right",
        },
      );

      const rowHeight =
        Math.max(
          1,
          wrappedValue.length,
        ) * 4;

      currentY += rowHeight;
    }

    /* ===================================
       BRAND
    =================================== */

    pdf.setTextColor(20);

    pdf.setFont(
      "helvetica",
      "bold",
    );

    pdf.setFontSize(17);

    pdf.text(
      "ZAMZ GAMING",
      pageWidth / 2,
      currentY,
      {
        align: "center",
      },
    );

    currentY += 5;

    pdf.setFontSize(8);

    pdf.setFont(
      "helvetica",
      "bold",
    );

    pdf.text(
      "WALK-IN SHOP RECEIPT",
      pageWidth / 2,
      currentY,
      {
        align: "center",
      },
    );

    currentY += 5;

    drawDivider();

    /* ===================================
       BILL INFORMATION
    =================================== */

    drawInformationRow(
      "Bill Number",
      sale.billNumber,
    );

    drawInformationRow(
      "Date",
      formattedDate,
    );

    drawInformationRow(
      "Time",
      formattedTime,
    );

    drawInformationRow(
      "Customer",
      sale.customerName?.trim() ||
        "Walk-in Customer",
    );

    currentY += 1;

    drawDivider();

    /* ===================================
       ITEMS
    =================================== */

    pdf.setFont(
      "helvetica",
      "bold",
    );

    pdf.setFontSize(9);

    pdf.setTextColor(20);

    pdf.text(
      "ITEMS",
      margin,
      currentY,
    );

    pdf.setFont(
      "helvetica",
      "normal",
    );

    pdf.setFontSize(7);

    pdf.setTextColor(90);

    pdf.text(
      `${totalQuantity} item(s)`,
      pageWidth - margin,
      currentY,
      {
        align: "right",
      },
    );

    currentY += 6;

    sale.items.forEach(
      (item, index) => {
        pdf.setFont(
          "helvetica",
          "bold",
        );

        pdf.setFontSize(8);

        pdf.setTextColor(20);

        const productLines =
          pdf.splitTextToSize(
            item.productName,
            contentWidth - 22,
          );

        pdf.text(
          productLines,
          margin,
          currentY,
        );

        pdf.text(
          formatPdfCurrency(
            item.totalPrice,
          ),
          pageWidth - margin,
          currentY,
          {
            align: "right",
          },
        );

        currentY +=
          productLines.length * 3.8;

        pdf.setFont(
          "helvetica",
          "normal",
        );

        pdf.setFontSize(7);

        pdf.setTextColor(90);

        pdf.text(
          `${formatPdfCurrency(
            item.unitPrice,
          )} x ${item.quantity}`,
          margin,
          currentY,
        );

        currentY += 4;

        if (
          index <
          sale.items.length - 1
        ) {
          pdf.setDrawColor(210);

          pdf.setLineDashPattern(
            [0.5, 1],
            0,
          );

          pdf.line(
            margin,
            currentY,
            pageWidth - margin,
            currentY,
          );

          pdf.setLineDashPattern(
            [],
            0,
          );

          currentY += 4;
        }
      },
    );

    drawDivider();

    /* ===================================
       TOTALS
    =================================== */

    drawInformationRow(
      "Subtotal",
      formatPdfCurrency(
        sale.subtotal,
      ),
    );

    if (sale.couponCode) {
      drawInformationRow(
        "Coupon",
        sale.couponCode,
      );
    }

    drawInformationRow(
      "Discount",
      `- ${formatPdfCurrency(
        sale.discountAmount,
      )}`,
    );

    currentY += 1;

    pdf.setDrawColor(30);

    pdf.line(
      margin,
      currentY,
      pageWidth - margin,
      currentY,
    );

    currentY += 6;

    pdf.setFont(
      "helvetica",
      "bold",
    );

    pdf.setFontSize(12);

    pdf.setTextColor(20);

    pdf.text(
      "TOTAL",
      margin,
      currentY,
    );

    pdf.text(
      formatPdfCurrency(
        sale.totalAmount,
      ),
      pageWidth - margin,
      currentY,
      {
        align: "right",
      },
    );

    currentY += 6;

    drawDivider();

    /* ===================================
       PAYMENT
    =================================== */

    drawInformationRow(
      "Payment Method",
      sale.paymentMethod,
    );

    drawInformationRow(
      "Payment Status",
      sale.paymentStatus,
    );

    currentY += 4;

    /* ===================================
       FOOTER
    =================================== */

    pdf.setFont(
      "helvetica",
      "bold",
    );

    pdf.setFontSize(9);

    pdf.setTextColor(20);

    pdf.text(
      "Thank you for visiting!",
      pageWidth / 2,
      currentY,
      {
        align: "center",
      },
    );

    currentY += 5;

    pdf.setFont(
      "helvetica",
      "normal",
    );

    pdf.setFontSize(7);

    pdf.setTextColor(90);

    pdf.text(
      "ZAMZ Gaming - Play more, enjoy more.",
      pageWidth / 2,
      currentY,
      {
        align: "center",
      },
    );

    pdf.save(
      createPdfFilename(),
    );
  }

  /* =====================================
     BROWSER PRINT
  ===================================== */

  function buildPrintDocument(
    title: string,
  ) {
    if (!receiptRef.current) {
      return null;
    }

    return `
      <!doctype html>
      <html lang="en">
        <head>
          <meta charset="UTF-8" />

          <meta
            name="viewport"
            content="width=device-width, initial-scale=1"
          />

          <title>${title}</title>

          <style>
            * {
              box-sizing: border-box;
            }

            body {
              margin: 0;
              padding: 16px;
              background: #ffffff;
              color: #111111;
              font-family: Arial, Helvetica, sans-serif;
            }

            .walk-in-receipt-paper {
              width: 100%;
              max-width: 380px;
              margin: 0 auto;
              padding: 20px;
              border: 1px solid #d4d4d4;
              background: #ffffff;
            }

            .walk-in-receipt-brand {
              text-align: center;
              padding-bottom: 14px;
              border-bottom: 1px dashed #777777;
            }

            .walk-in-receipt-brand-icon,
            svg {
              display: none;
            }

            .walk-in-receipt-brand h2 {
              margin: 0;
              font-size: 24px;
            }

            .walk-in-receipt-brand p {
              margin: 5px 0 0;
              font-size: 11px;
              font-weight: 700;
              letter-spacing: 1px;
              text-transform: uppercase;
            }

            .walk-in-receipt-section {
              display: grid;
              gap: 8px;
              padding: 14px 0;
              border-bottom: 1px dashed #777777;
            }

            .walk-in-receipt-row {
              display: flex;
              align-items: flex-start;
              justify-content: space-between;
              gap: 16px;
              font-size: 12px;
            }

            .walk-in-receipt-row span {
              color: #555555;
            }

            .walk-in-receipt-row strong {
              max-width: 65%;
              text-align: right;
              word-break: break-word;
            }

            .walk-in-receipt-items-heading {
              display: flex;
              align-items: center;
              justify-content: space-between;
              margin-bottom: 4px;
            }

            .walk-in-receipt-items-heading h3 {
              margin: 0;
              font-size: 13px;
              text-transform: uppercase;
            }

            .walk-in-receipt-items-heading span {
              font-size: 11px;
              color: #555555;
            }

            .walk-in-receipt-item {
              display: grid;
              grid-template-columns:
                minmax(0, 1fr) auto;
              gap: 12px;
              padding: 8px 0;
            }

            .walk-in-receipt-item
              + .walk-in-receipt-item {
              border-top:
                1px dotted #cccccc;
            }

            .walk-in-receipt-item-details strong {
              display: block;
              margin-bottom: 3px;
              font-size: 12px;
            }

            .walk-in-receipt-item-details span {
              color: #555555;
              font-size: 11px;
            }

            .walk-in-receipt-item-total {
              font-size: 12px;
              white-space: nowrap;
            }

            .walk-in-receipt-grand-total {
              margin-top: 4px;
              padding-top: 10px;
              border-top: 1px solid #222222;
              font-size: 16px;
            }

            .walk-in-receipt-status {
              display: inline-flex;
              align-items: center;
              justify-content: center;
              min-width: 64px;
              padding: 3px 8px;
              border: 1px solid #222222;
              border-radius: 999px;
              font-size: 10px;
              text-transform: uppercase;
            }

            .walk-in-receipt-message {
              padding-top: 16px;
              text-align: center;
            }

            .walk-in-receipt-message strong {
              display: block;
              margin-bottom: 4px;
              font-size: 13px;
            }

            .walk-in-receipt-message p {
              margin: 0;
              color: #555555;
              font-size: 11px;
            }

            @page {
              size: 80mm auto;
              margin: 5mm;
            }

            @media print {
              body {
                padding: 0;
              }

              .walk-in-receipt-paper {
                max-width: none;
                padding: 0;
                border: 0;
              }
            }
          </style>
        </head>

        <body>
          ${receiptRef.current.outerHTML}
        </body>
      </html>
    `;
  }

  function openPrintDialog(
    title: string,
  ) {
    const documentContent =
      buildPrintDocument(title);

    if (!documentContent) {
      window.alert(
        "Receipt content is unavailable.",
      );

      return;
    }

    const printWindow =
      window.open(
        "",
        "_blank",
        "width=520,height=760",
      );

    if (!printWindow) {
      window.alert(
        "Please allow pop-ups and try again.",
      );

      return;
    }

    printWindow.document.open();

    printWindow.document.write(
      documentContent,
    );

    printWindow.document.close();

    const waitForPrintWindow =
      () => {
        if (
          printWindow.closed
        ) {
          return;
        }

        if (
          printWindow.document
            .readyState ===
          "complete"
        ) {
          printWindow.focus();

          window.setTimeout(
            () => {
              printWindow.print();
            },
            500,
          );

          return;
        }

        window.setTimeout(
          waitForPrintWindow,
          100,
        );
      };

    waitForPrintWindow();
  }

  function handleOverlayClick(
    event: MouseEvent<HTMLDivElement>,
  ) {
    if (
      event.target ===
      event.currentTarget
    ) {
      onClose();
    }
  }

  return (
    <div
      className="walk-in-receipt-overlay"
      onMouseDown={
        handleOverlayClick
      }
    >
      <div
        className="walk-in-receipt-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="walk-in-receipt-dialog-title"
      >
        <header className="walk-in-receipt-dialog-header">
          <div className="walk-in-receipt-dialog-heading">
            <div className="walk-in-receipt-dialog-heading-icon">
              <ReceiptText
                size={22}
              />
            </div>

            <div>
              <h2 id="walk-in-receipt-dialog-title">
                Sale Created
              </h2>

              <p>
                Review, print, or
                download the receipt.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="walk-in-receipt-close-button"
            onClick={onClose}
            aria-label="Close receipt dialog"
          >
            <X size={20} />
          </button>
        </header>

        <div className="walk-in-receipt-dialog-body">
          <div
            className="walk-in-receipt-paper"
            ref={receiptRef}
          >
            <section className="walk-in-receipt-brand">
              <div className="walk-in-receipt-brand-icon">
                <ReceiptText
                  size={24}
                />
              </div>

              <h2>
                ZAMZ Gaming
              </h2>

              <p>
                Walk-in Shop Receipt
              </p>
            </section>

            <section className="walk-in-receipt-section">
              <div className="walk-in-receipt-row">
                <span>
                  Bill Number
                </span>

                <strong>
                  {sale.billNumber}
                </strong>
              </div>

              <div className="walk-in-receipt-row">
                <span>
                  Date
                </span>

                <strong>
                  {formattedDate}
                </strong>
              </div>

              <div className="walk-in-receipt-row">
                <span>
                  Time
                </span>

                <strong>
                  {formattedTime}
                </strong>
              </div>

              <div className="walk-in-receipt-row">
                <span>
                  Customer
                </span>

                <strong>
                  {sale.customerName?.trim() ||
                    "Walk-in Customer"}
                </strong>
              </div>
            </section>

            <section className="walk-in-receipt-section">
              <div className="walk-in-receipt-items-heading">
                <h3>
                  Items
                </h3>

                <span>
                  {totalQuantity} item(s)
                </span>
              </div>

              {sale.items.map(
                (item) => (
                  <div
                    className="walk-in-receipt-item"
                    key={`${item.productId}-${item.productName}`}
                  >
                    <div className="walk-in-receipt-item-details">
                      <strong>
                        {
                          item.productName
                        }
                      </strong>

                      <span>
                        {formatCurrency(
                          item.unitPrice,
                        )}{" "}
                        ×{" "}
                        {
                          item.quantity
                        }
                      </span>
                    </div>

                    <strong className="walk-in-receipt-item-total">
                      {formatCurrency(
                        item.totalPrice,
                      )}
                    </strong>
                  </div>
                ),
              )}
            </section>

            <section className="walk-in-receipt-section">
              <div className="walk-in-receipt-row">
                <span>
                  Subtotal
                </span>

                <strong>
                  {formatCurrency(
                    sale.subtotal,
                  )}
                </strong>
              </div>

              {sale.couponCode && (
                <div className="walk-in-receipt-row">
                  <span>
                    Coupon
                  </span>

                  <strong>
                    {
                      sale.couponCode
                    }
                  </strong>
                </div>
              )}

              <div className="walk-in-receipt-row">
                <span>
                  Discount
                </span>

                <strong>
                  −{" "}
                  {formatCurrency(
                    sale.discountAmount,
                  )}
                </strong>
              </div>

              <div className="walk-in-receipt-row walk-in-receipt-grand-total">
                <span>
                  Total
                </span>

                <strong>
                  {formatCurrency(
                    sale.totalAmount,
                  )}
                </strong>
              </div>
            </section>

            <section className="walk-in-receipt-section">
              <div className="walk-in-receipt-row">
                <span>
                  Payment Method
                </span>

                <strong>
                  {
                    sale.paymentMethod
                  }
                </strong>
              </div>

              <div className="walk-in-receipt-row">
                <span>
                  Payment Status
                </span>

                <strong
                  className={
                    sale.paymentStatus ===
                    "Paid"
                      ? "walk-in-receipt-status paid"
                      : "walk-in-receipt-status pending"
                  }
                >
                  {sale.paymentStatus ===
                  "Paid" ? (
                    <CheckCircle2
                      size={13}
                    />
                  ) : (
                    <CircleAlert
                      size={13}
                    />
                  )}

                  {
                    sale.paymentStatus
                  }
                </strong>
              </div>
            </section>

            <footer className="walk-in-receipt-message">
              <strong>
                Thank you for visiting!
              </strong>

              <p>
                ZAMZ Gaming — Play
                more, enjoy more.
              </p>
            </footer>
          </div>
        </div>

        <footer className="walk-in-receipt-dialog-footer">
          <button
            type="button"
            className="walk-in-receipt-secondary-button"
            onClick={onClose}
          >
            Close
          </button>

          <div className="walk-in-receipt-action-group">
            <button
              type="button"
              className="walk-in-receipt-secondary-button"
              onClick={
                downloadReceiptPdf
              }
            >
              <Download
                size={17}
              />

              Download PDF
            </button>

            <button
              type="button"
              className="walk-in-receipt-primary-button"
              onClick={() =>
                openPrintDialog(
                  `ZAMZ Gaming Receipt - ${sale.billNumber}`,
                )
              }
            >
              <Printer
                size={17}
              />

              Print Receipt
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default WalkInSaleReceiptDialog;