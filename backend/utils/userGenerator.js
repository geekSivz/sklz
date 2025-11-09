/**
 * Generate username from ID and name
 * Format: IDFF_LL (ID + First 2 letters + Last 2 letters)
 * Example: John Doe with ID 5 → 5JO_DE
 */
function generateUsername(id, name) {
  if (!name) return `user${id}`;
  
  const cleanName = name.trim().toUpperCase();
  const parts = cleanName.split(/\s+/); // Split by whitespace
  
  let firstTwo = "";
  let lastTwo = "";
  
  if (parts.length === 1) {
    // Single name: take first 2 and last 2 from same word
    const singleName = parts[0];
    firstTwo = singleName.substring(0, 2).padEnd(2, 'X');
    lastTwo = singleName.substring(Math.max(0, singleName.length - 2)).padEnd(2, 'X');
  } else {
    // Multiple names: first 2 from first name, last 2 from last name
    const firstName = parts[0];
    const lastName = parts[parts.length - 1];
    
    firstTwo = firstName.substring(0, 2).padEnd(2, 'X');
    lastTwo = lastName.substring(Math.max(0, lastName.length - 2)).padEnd(2, 'X');
  }
  
  return `${id}${firstTwo}_${lastTwo}`;
}

/**
 * Generate default password
 * Format: name@year (e.g., john@2025)
 */
function generateDefaultPassword(name) {
  const year = new Date().getFullYear();
  const cleanName = name?.trim().toLowerCase().split(/\s+/)[0] || "user";
  return `${cleanName}@${year}`;
}

/**
 * Generate email from username and school name
 * Format: username@schoolname.com
 * Example: john@lincolnhigh.com
 */
function generateEmail(username, schoolName = "sklz") {
  // Clean school name: remove spaces, special chars, convert to lowercase
  const cleanSchoolName = schoolName
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '') // Remove all non-alphanumeric
    .trim();
  
  const domain = cleanSchoolName || "sklz";
  return `${username.toLowerCase()}@${domain}.com`;
}

module.exports = {
  generateUsername,
  generateDefaultPassword,
  generateEmail
};

