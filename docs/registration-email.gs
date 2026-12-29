/**
 * TechupHR.asia registration email flow (Google Apps Script)
 * Deploy: Deploy > New deployment > Web app
 *   Execute as: Me | Who has access: Anyone
 * Then put the Web app URL into index.html (REGISTRATION_ENDPOINT).
 *
 * Flow: applicant submits -> admin gets approval email with Approve link,
 * applicant gets confirmation email. Admin clicks Approve -> applicant
 * gets approval email.
 */
var ADMIN_EMAIL = "jobbiecsp@gmail.com";
var SITE_URL = "https://techuphr.github.io";

function doPost(e) {
  var p = (e && e.parameter) || {};
  var name = p.name || "", email = p.email || "",
      type = p.member_type || "", message = p.message || "";
  if (!email) return page_("Missing email.");
  var token = Utilities.getUuid();
  var props = PropertiesService.getScriptProperties();
  props.setProperty("pending_" + token,
    JSON.stringify({ name: name, email: email, type: type, at: new Date().toISOString() }));
  var approveUrl = ScriptApp.getService().getUrl() +
    "?action=approve&token=" + encodeURIComponent(token);
  MailApp.sendEmail({
    to: ADMIN_EMAIL, replyTo: email,
    subject: "TechupHR.asia registration — approval needed: " + name,
    body: message + "\n\nAPPROVE this applicant:\n" + approveUrl +
      "\n\nOr reply to this email to contact the applicant."
  });
  MailApp.sendEmail({
    to: email,
    subject: "TechupHR.asia — submission received, waiting for approval",
    body: "Thank you for registering with TechupHR.asia, " + name + ".\n" +
      "Your submission was received successfully and is now waiting for admin approval. " +
      "We will email you once approved.\n\n" +
      "感謝你登記 TechupHR.asia，我們已成功收到你的申請，現正等候管理員審批，獲批後會再以電郵通知你。"
  });
  return HtmlService.createHtmlOutput(
    "<script>location.replace('" + SITE_URL + "/?registered=pending#signup')</script>" +
    "Submitted. Redirecting…");
}

function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.action !== "approve" || !p.token) return page_("TechupHR.asia registration service.");
  var props = PropertiesService.getScriptProperties();
  var raw = props.getProperty("pending_" + p.token);
  if (!raw) return page_("This approval link was already used or has expired.");
  var app = JSON.parse(raw);
  props.deleteProperty("pending_" + p.token);
  MailApp.sendEmail({
    to: app.email,
    subject: "TechupHR.asia — approved ✓",
    body: "Good news, " + app.name + " — your TechupHR.asia registration is approved.\n" +
      "Sign in on the site with this email to unlock the member pages: " + SITE_URL + "\n\n" +
      "好消息，你的 TechupHR.asia 登記已獲批。請到網站用此電郵登入，解鎖會員專區。"
  });
  return page_("Approved ✓ " + app.name + " (" + app.email + ") has been emailed.");
}

function page_(text) {
  return HtmlService.createHtmlOutput(
    "<body style='font-family:sans-serif;padding:40px'><h2>" + text + "</h2></body>");
}
