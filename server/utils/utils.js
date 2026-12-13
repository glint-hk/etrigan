const generateRandomString = (length, chars) => {
  var mask = "";
  if (chars.indexOf("a") > -1) mask += "abcdefghijklmnopqrstuvwxyz";
  if (chars.indexOf("A") > -1) mask += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  if (chars.indexOf("#") > -1) mask += "0123456789";
  if (chars.indexOf("!") > -1) mask += "~`!@#$%^&*()_+-={}[]:\";'<>?,./|\\";
  var result = "";
  for (var i = length; i > 0; --i)
    result += mask[Math.floor(Math.random() * mask.length)];
  return result;
};

const formatName = (firstName, middleName, lastName) => {
  let name = [firstName];
  if (middleName) name = [...name, middleName];
  if (lastName) name = [...name, lastName];
  return name.join(" ");
};

function formatDateToLocalIndia(date) {
  // Timezone offset for Asia/Kolkata in minutes (5 hours 30 minutes ahead of UTC)
  const offsetMinutes = 330;

  // Get the UTC time in milliseconds
  const utcTime = date.getTime();

  // Create a new date object adjusted for the timezone offset
  const kolkataTime = new Date(utcTime + offsetMinutes * 60000);

  // Get day, month, and year in local time
  const day = kolkataTime.getDate().toString().padStart(2, '0');
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const month = monthNames[kolkataTime.getMonth()];
  const year = kolkataTime.getFullYear();

  // Format the date as DD-MMM-YYYY
  return `${day}-${month}-${year}`;
}

module.exports = {
  generateRandomString,
  formatName,
  formatDateToLocalIndia
};
