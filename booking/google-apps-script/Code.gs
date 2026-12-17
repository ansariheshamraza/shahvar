/**
 * SHAHVAR | 27th Expression of Craftsmanship
 * Google Sheets + Apps Script Free Booking Receiver
 *
 * SETUP:
 * 1. Open your Google Sheet -> Extensions -> Apps Script.
 * 2. Paste this entire file into Code.gs and click Save.
 * 3. Click Deploy -> New deployment -> Web app.
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 4. Copy the Web App URL and paste it into js/app.js -> CONFIG.GOOGLE_SCRIPT_URL.
 */

const SHEET_NAME = "Bookings";
const NOTIFY_EMAIL = ""; // Optional: add your email for instant booking alerts

function doPost(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);

    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      sheet.appendRow([
        "Timestamp (IST)",
        "Patron Pass ID",
        "Full Name",
        "Phone / WhatsApp",
        "Email",
        "Instagram",
        "Consultation Type",
        "Consultation Fee",
        "Bespoke Interest",
        "Preferred Date",
        "Notes",
        "Privilege"
      ]);
      sheet.getRange(1, 1, 1, 12).setFontWeight("bold");
      sheet.setFrozenRows(1);
    }

    const p = e.parameter || {};
    const istTime = Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy-MM-dd HH:mm:ss");

    sheet.appendRow([
      istTime,
      p.patronId || "",
      p.name || "",
      p.phone || "",
      p.email || "",
      p.instagram || "",
      p.consultationType || "",
      p.consultationFee || "No Fee",
      p.interest || "",
      p.preferredDate || "",
      p.notes || "",
      p.privilege || "10% Bespoke Privilege"
    ]);

    if (NOTIFY_EMAIL) {
      MailApp.sendEmail({
        to: NOTIFY_EMAIL,
        subject: `New 27th Expression Booking: ${p.patronId || "Patron"} (${p.name || "Guest"})`,
        body: [
          `Patron Pass: ${p.patronId || ""}`,
          `Name: ${p.name || ""}`,
          `Phone: ${p.phone || ""}`,
          `Email: ${p.email || ""}`,
          `Instagram: ${p.instagram || ""}`,
          `Experience: ${p.consultationType || ""}`,
          `Consultation Fee: ${p.consultationFee || "No Fee"}`,
          `Interest: ${p.interest || ""}`,
          `Preferred Date: ${p.preferredDate || ""}`,
          `Notes: ${p.notes || ""}`
        ].join("\n")
      });
    }

    return ContentService
      .createTextOutput(JSON.stringify({ status: "success", patronId: p.patronId || "" }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: "error", message: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
