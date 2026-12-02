/************************************************************************
 * ANIKET FARMHOUSE — Google Sheets backend (Google Apps Script)
 * ---------------------------------------------------------------------
 * Handles the website's booking, contact, sign-up and sign-in requests
 * and stores them in a Google Sheet.
 *
 * ────────────────────────────────────────────────────────────────────
 * SETUP (one time)
 *  1. Create a new Google Sheet. Keep it open.
 *  2. Extensions ▸ Apps Script. Delete any starter code.
 *  3. Paste this whole file in. Save.
 *  4. In the function dropdown pick  setupSheets  and click Run.
 *     (Approve the permissions it asks for the first time.)
 *     This creates the Bookings / Users / Enquiries tabs + columns.
 *  5. Deploy ▸ New deployment ▸ type "Web app".
 *        - Execute as:  Me
 *        - Who has access:  Anyone
 *     Click Deploy and COPY the Web app URL (ends in /exec).
 *  6. In the website HTML, set:  var API_ENDPOINT = "PASTE_THE_/exec_URL";
 *
 * SECURITY NOTE (read this):
 *  Because a GitHub Pages site is public and holds no secrets, this web
 *  app must be open to "Anyone". That means the endpoint URL can be
 *  called by anyone who has it. Passwords are hashed (SHA-256 + salt)
 *  and never stored in plain text, but this is still a spreadsheet, not
 *  a real auth system — there are no sessions or tokens. Fine for a
 *  small farmhouse booking site; do NOT reuse these passwords anywhere
 *  important. For proper logins later, move auth to Firebase Auth and
 *  keep this script for bookings/enquiries only.
 *
 *  To get an email on every new booking, set OWNER_EMAIL below.
 ************************************************************************/

var OWNER_EMAIL = "";   // e.g. "aniket@example.com" — leave "" to skip emails

var USERS_HEADERS   = ["Timestamp","Name","Phone","Email","PasswordHash","Salt","Role"];
var BOOK_HEADERS    = ["Timestamp","BookingID","Name","Email","Phone","Package",
                       "Date / Check-in","Check-out","Guests","Nights","Estimated Total","Notes","Status"];
var ENQUIRY_HEADERS = ["Timestamp","Name","Email","Phone","Message"];

/* ---------- one-time setup: builds the tabs and header columns ---------- */
function setupSheets(){
  getOrCreate_("Bookings",  BOOK_HEADERS);
  getOrCreate_("Users",     USERS_HEADERS);
  getOrCreate_("Enquiries", ENQUIRY_HEADERS);
  SpreadsheetApp.flush();
  SpreadsheetApp.getActiveSpreadsheet().toast("Sheets ready: Bookings, Users, Enquiries", "Aniket Farmhouse", 5);
}

function getOrCreate_(name, headers){
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name);
  if(!sh){ sh = ss.insertSheet(name); }
  if(sh.getLastRow() === 0){
    sh.getRange(1,1,1,headers.length).setValues([headers]).setFontWeight("bold").setBackground("#38452E").setFontColor("#F6F1E6");
    sh.setFrozenRows(1);
    sh.autoResizeColumns(1, headers.length);
  }
  return sh;
}

/* ---------- web app entry points ---------- */
function doGet(e){
  return json_({ ok:true, service:"Aniket Farmhouse API" });
}

function doPost(e){
  try{
    var data = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    var action = String(data.action || "").toLowerCase();
    if(action === "signup")  return json_(signup_(data));
    if(action === "login")   return json_(login_(data));
    if(action === "book")    return json_(book_(data));
    if(action === "contact") return json_(contact_(data));
    if(action === "forgot")  return json_(forgot_(data));
    return json_({ ok:false, error:"Unknown action" });
  }catch(err){
    return json_({ ok:false, error:String(err) });
  }
}

function json_(obj){
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/* ---------- helpers ---------- */
function hash_(pw, salt){
  var bytes = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256, salt + "::" + pw, Utilities.Charset.UTF_8);
  return bytes.map(function(b){ return ("0" + (b & 0xff).toString(16)).slice(-2); }).join("");
}
function newSalt_(){ return Utilities.getUuid().replace(/-/g, ""); }

function findUserRow_(email){
  var sh = getOrCreate_("Users", USERS_HEADERS);
  var vals = sh.getDataRange().getValues();
  var target = String(email || "").trim().toLowerCase();
  for(var i = 1; i < vals.length; i++){
    if(String(vals[i][3]).trim().toLowerCase() === target){ return { row:i+1, data:vals[i] }; }
  }
  return null;
}

/* ---------- actions ---------- */
function signup_(d){
  if(!d.name || !d.email || !d.password) return { ok:false, error:"Missing name, email or password" };
  if(findUserRow_(d.email)) return { ok:false, error:"An account with that email already exists" };
  var salt = newSalt_();
  getOrCreate_("Users", USERS_HEADERS)
    .appendRow([ new Date(), d.name, d.phone || "", d.email, hash_(d.password, salt), salt, "client" ]);
  return { ok:true, name:d.name, email:d.email, role:"client" };
}

function login_(d){
  var u = findUserRow_(d.email || "");
  if(!u) return { ok:false, error:"No account found for that email" };
  var storedHash = u.data[4], salt = u.data[5], role = u.data[6] || "client", name = u.data[1];
  if(hash_(d.password || "", salt) !== storedHash) return { ok:false, error:"Incorrect password" };
  return { ok:true, name:name, email:d.email, role:role };
}

function book_(d){
  var id = "AF" + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyMMdd")
           + "-" + Math.floor(Math.random()*9000 + 1000);
  getOrCreate_("Bookings", BOOK_HEADERS).appendRow([
    new Date(), id, d.name || "", d.email || "", d.phone || "", d.package || "",
    d.checkin || "", d.checkout || "", d.guests || "", d.nights || "", d.total || "",
    d.notes || "", "New request"
  ]);
  if(OWNER_EMAIL){
    try{
      MailApp.sendEmail(OWNER_EMAIL, "New booking request · " + id,
        "Package: " + (d.package||"") + "\nName: " + (d.name||"") + "\nPhone: " + (d.phone||"") +
        "\nEmail: " + (d.email||"") + "\nDate/Check-in: " + (d.checkin||"") +
        "\nCheck-out: " + (d.checkout||"") + "\nGuests: " + (d.guests||"") +
        "\nEstimated total: " + (d.total||"") + "\nNotes: " + (d.notes||""));
    }catch(err){}
  }
  return { ok:true, bookingId:id };
}

function contact_(d){
  getOrCreate_("Enquiries", ENQUIRY_HEADERS)
    .appendRow([ new Date(), d.name || "", d.email || "", d.phone || "", d.message || "" ]);
  if(OWNER_EMAIL){
    try{ MailApp.sendEmail(OWNER_EMAIL, "New enquiry from the website",
      "Name: " + (d.name||"") + "\nEmail: " + (d.email||"") + "\nPhone: " + (d.phone||"") +
      "\n\n" + (d.message||"")); }catch(err){}
  }
  return { ok:true };
}

function forgot_(d){
  // Password reset is handled manually for now (a Sheet can't do secure reset tokens).
  // Always returns ok so the site can't be used to discover which emails exist.
  if(OWNER_EMAIL){
    try{ MailApp.sendEmail(OWNER_EMAIL, "Password reset requested", "Email: " + (d.email||"")); }catch(err){}
  }
  return { ok:true };
}

/* ---------- optional: make yourself admin ----------
 * After signing up through the website, open the Users tab and change
 * your row's "Role" cell from  client  to  admin. Or run this once with
 * your email filled in:
 */
function makeAdmin(){
  var email = "";  // <-- put the email you signed up with, then Run
  if(!email) return;
  var u = findUserRow_(email);
  if(u){ getOrCreate_("Users", USERS_HEADERS).getRange(u.row, 7).setValue("admin"); }
}
