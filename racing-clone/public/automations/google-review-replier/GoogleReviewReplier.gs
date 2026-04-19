/**
 * Google Review Replier — Google Apps Script
 *
 * - Scans Gmail for Google Business Profile review notifications
 * - Parses Review ID + Location ID from Reply links in the email body
 * - Calls Gemini to draft a reply
 * - 4–5 stars: posts via Google Business Profile API (updateReply)
 * - 1–3 stars: does NOT auto-post; logs and creates a Gmail draft for the owner
 * - Appends rows to a "Log" sheet: Date, Customer Name, Star Rating, Status
 *
 * SETUP (required):
 * 1) Create a Google Sheet bound to this project OR set SPREADSHEET_ID in Script Properties.
 * 2) Script Properties (Project Settings): GEMINI_API_KEY, GBP_ACCOUNT_ID, OWNER_EMAIL,
 *    optionally SPREADSHEET_ID, GEMINI_MODEL.
 * 3) Enable APIs: Gemini API key from Google AI Studio; enable Business Profile API in Cloud Console.
 * 4) OAuth scopes: add to appsscript.json (see companion manifest) and authorize on first run.
 * 5) Adjust Gmail search query REVIEW_QUERY to match your inbox.
 *
 * NOTE: Email HTML varies by locale. Tweak regexes in extractReplyUrl_ / extractStarRating_ for your messages.
 */

/** Gmail search — tune to your notifications */
var REVIEW_QUERY =
  'from:google OR from:google.com subject:(review OR "Business Profile" OR "Google Business") newer_than:7d';

/** Default Gemini model (change via Script Property GEMINI_MODEL). Gemini 3 Flash when available in API. */
var DEFAULT_GEMINI_MODEL = 'gemini-2.0-flash';

/** Business Profile API base (v4 accounts path — common for replies) */
var GBP_V4_BASE = 'https://mybusiness.googleapis.com/v4/accounts/';

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Review Replier')
    .addItem('Run setup (Log sheet)', 'setupLogSheet')
    .addItem('Process new review emails', 'processReviewEmails')
    .addToUi();
}

/** Creates "Log" sheet with headers if missing */
function setupLogSheet() {
  var ss = getSpreadsheet_();
  var sh = ss.getSheetByName('Log');
  if (!sh) {
    sh = ss.insertSheet('Log');
  }
  if (sh.getLastRow() === 0) {
    sh.appendRow(['Date', 'Customer Name', 'Star Rating', 'Status', 'Notes']);
    sh.getRange(1, 1, 1, 5).setFontWeight('bold');
  }
  SpreadsheetApp.getUi().alert('Log sheet is ready.');
}

function getSpreadsheet_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('SPREADSHEET_ID');
  if (id) return SpreadsheetApp.openById(id);
  return SpreadsheetApp.getActiveSpreadsheet();
}

function processReviewEmails() {
  var props = PropertiesService.getScriptProperties();
  var geminiKey = props.getProperty('GEMINI_API_KEY');
  var accountId = props.getProperty('GBP_ACCOUNT_ID');
  var ownerEmail = props.getProperty('OWNER_EMAIL');
  if (!geminiKey || !accountId || !ownerEmail) {
    throw new Error('Set Script Properties: GEMINI_API_KEY, GBP_ACCOUNT_ID, OWNER_EMAIL');
  }

  setupLogSheet();
  var ss = getSpreadsheet_();
  var logSheet = ss.getSheetByName('Log');
  var threads = GmailApp.search(REVIEW_QUERY, 0, 20);

  threads.forEach(function (thread) {
    thread.getMessages().forEach(function (msg) {
      if (msg.isInTrash() || msg.isDraft()) return;
      var subject = msg.getSubject();
      var body = msg.getPlainBody();
      var html = msg.getBody();
      var combined = body + '\n' + stripHtml_(html);

      var ids = extractIdsFromEmail_(combined);
      var stars = extractStarRating_(combined);
      var customer = extractCustomerName_(combined, subject);

      if (!ids || !ids.reviewId || !ids.locationId) {
        return;
      }
      if (stars < 1 || stars > 5) {
        appendLog_(logSheet, customer, '?', 'Skipped', 'Could not parse star rating');
        return;
      }

      var reviewSnippet = extractReviewSnippet_(combined);
      var replyText = callGemini_(geminiKey, props.getProperty('GEMINI_MODEL') || DEFAULT_GEMINI_MODEL, reviewSnippet, stars);

      var labelName = 'GBP_PROCESSED_' + msg.getId();
      if (GmailApp.getUserLabelByName(labelName)) {
        return;
      }

      if (stars >= 4) {
        try {
          postReviewReply_(accountId, ids.locationId, ids.reviewId, replyText);
          appendLog_(logSheet, customer, String(stars), 'Posted', 'Auto-reply via API');
        } catch (e) {
          appendLog_(logSheet, customer, String(stars), 'Error', String(e.message || e));
        }
      } else {
        createOwnerDraft_(ownerEmail, customer, stars, replyText, ids);
        appendLog_(logSheet, customer, String(stars), 'Draft', 'Owner must review — not auto-posted');
      }

      var lbl = GmailApp.getUserLabelByName(labelName) || GmailApp.createLabel(labelName);
      msg.addLabel(lbl);
    });
  });
}

function appendLog_(sheet, customer, stars, status, notes) {
  sheet.appendRow([new Date(), customer, stars, status, notes]);
}

/** Try to find Reply URL and parse location + review IDs (patterns vary — adjust for your emails) */
function extractIdsFromEmail_(text) {
  var url = extractReplyUrl_(text);
  if (!url) return null;

  // Common patterns: .../locations/LOC/reviews/REV/... or ...locationId=LOC&...reviewId=REV
  var m = url.match(/locations\/([0-9]+)\/reviews\/([0-9]+)/);
  if (m) return { locationId: m[1], reviewId: m[2] };

  m = url.match(/[?&]locationId=([^&]+).*?[?&]reviewId=([^&]+)/);
  if (m) return { locationId: decodeURIComponent(m[1]), reviewId: decodeURIComponent(m[2]) };

  m = url.match(/reviewId=([0-9]+)[^0-9]*location[^0-9]*([0-9]+)/i);
  if (m) return { locationId: m[2], reviewId: m[1] };

  return null;
}

function extractReplyUrl_(text) {
  var re = /https?:\/\/[^\s"'<>]+business\.google\.com[^\s"'<>]*/i;
  var m = text.match(re);
  if (m) return m[0];
  re = /https?:\/\/[^\s"'<>]*google\.com\/[^\s"'<>]*review[^\s"'<>]*/i;
  m = text.match(re);
  return m ? m[0] : null;
}

function extractStarRating_(text) {
  var m = text.match(/(\d)\s*(?:\/|out of)\s*5/i);
  if (m) return parseInt(m[1], 10);
  m = text.match(/(\d)\s*star/i);
  if (m) return Math.min(5, Math.max(1, parseInt(m[1], 10)));
  var stars = (text.match(/★/g) || []).length;
  if (stars >= 1 && stars <= 5) return stars;
  return -1;
}

function extractCustomerName_(body, subject) {
  var m = body.match(/from\s+([^\n]+)/i) || subject.match(/:\s*(.+)$/);
  if (m) return m[1].trim().slice(0, 120);
  return 'Customer';
}

function extractReviewSnippet_(text) {
  var m = text.match(/"([^"]{10,500})"/);
  return m ? m[1] : text.slice(0, 800);
}

function stripHtml_(html) {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
}

function callGemini_(apiKey, model, reviewText, stars) {
  var url =
    'https://generativelanguage.googleapis.com/v1beta/models/' +
    model +
    ':generateContent?key=' +
    encodeURIComponent(apiKey);
  var prompt =
    'You write short, professional Google Business Profile review replies (2–4 sentences). ' +
    'Thank the customer, be specific, invite them back. No hashtags. Review text:\n' +
    reviewText +
    '\nStar rating (for tone): ' +
    stars;
  var payload = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { temperature: 0.6, maxOutputTokens: 512 },
  };
  var res = UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(payload),
    muteHttpExceptions: true,
  });
  var code = res.getResponseCode();
  var json = JSON.parse(res.getContentText());
  if (code !== 200) throw new Error('Gemini error ' + code + ': ' + res.getContentText());
  var parts = (((json.candidates || [])[0] || {}).content || {}).parts || [];
  var out = parts.map(function (p) { return p.text || ''; }).join('');
  if (!out) throw new Error('Empty Gemini response');
  return out.trim();
}

/**
 * Posts reply using Business Profile API v4 style.
 * Requires OAuth token with https://www.googleapis.com/auth/business.manage
 */
function postReviewReply_(accountId, locationId, reviewId, comment) {
  var token = ScriptApp.getOAuthToken();
  var url =
    GBP_V4_BASE +
    encodeURIComponent(accountId) +
    '/locations/' +
    encodeURIComponent(locationId) +
    '/reviews/' +
    encodeURIComponent(reviewId) +
    '/reply';
  var res = UrlFetchApp.fetch(url, {
    method: 'put',
    contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + token },
    payload: JSON.stringify({ comment: comment }),
    muteHttpExceptions: true,
  });
  var code = res.getResponseCode();
  if (code < 200 || code >= 300) {
    throw new Error('GBP reply failed ' + code + ': ' + res.getContentText());
  }
}

function createOwnerDraft_(ownerEmail, customer, stars, suggestedReply, ids) {
  var subject = '[Review reply draft] ' + customer + ' — ' + stars + ' stars';
  var body =
    'Do NOT auto-posted (rating under 4 stars).\n\n' +
    'Suggested reply:\n\n' +
    suggestedReply +
    '\n\n---\nLocation ID: ' +
    ids.locationId +
    ' | Review ID: ' +
    ids.reviewId;
  GmailApp.createDraft(ownerEmail, subject, body);
}
