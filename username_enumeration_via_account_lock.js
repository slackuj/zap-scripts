/*
  THIS SCRIPT IS A PAYLOAD GENERATOR FOR USERNAME ENUMERATION FOR 
  Lab: Username enumeration via account lock  AT
  https://portswigger.net/web-security/authentication/password-based/lab-username-enumeration-via-account-lock

  IT ALSO IMPLEMENTS CLUSTERBOMB ATTACK !!!
*/

// This script is designed for sandboxed environments like ZAP/Burp,
// using Java Interoperability (Graal.js or Nashorn) for file access.

// NOTE: This requires the execution environment to expose Java classes.
// If this fails, the tool's UI (File Payload) is the only alternative.

/**
 * Reads a file using Java Interoperability and returns an array of lines.
 * This is the replacement for Node.js's fs.
 * @param {string} filename The absolute path to the wordlist file.
 * @returns {string[]} An array of cleaned words.
 */
function readWordlistJava(filename) {
    // 1. Check for Java API availability
    if (typeof Java === 'undefined') {
        print(`[ERROR] Java API not found. Cannot read file: ${filename}`);
        return [];
    }
    
    try {
        // Import necessary Java classes
        const Files = Java.type('java.nio.file.Files');
        const Paths = Java.type('java.nio.file.Paths');
        
        // Read all lines from the file into a Java List<String>
        const path = Paths.get(filename);
        const lines = Files.readAllLines(path);
        
        // Convert the Java List to a JavaScript Array and clean up
        let words = [];
        lines.forEach(line => {
            const word = String(line).trim(); // Ensure it's a JS string and trim
            if (word.length > 0) {
                words.push(word);
                print(word);
            }
        });
        
        print(`[INFO] Successfully read ${words.length} words from file.`);
        return words;
        
    } catch (error) {
        // Use 'print' for ZAP/Burp console logging
        print(`[ERROR] Failed to read file ${filename}: ${error.message}`);
        return [];
    }
}

// --- USAGE: FILE READING HERE ---
// Ensure this path is absolutely correct and accessible by the tool's runtime user.
// Usage Example: Assuming the file is named 'parameter1.wordlists'
const wordlist = readWordlistJava('/path/to/candidate/users/file');
//console.log(`Read ${wordlist.length} words.`);

//for (const word of wordlist) {
//      console.log(word);
//}
// console.log("First 5 words:", wordlist.slice(0, 5));
//
//
// Auxiliary variables/constants for payload generation.
var NUMBER_OF_PAYLOADS = wordlist.length * 5;
var INITIAL_VALUE = 1;
var count = INITIAL_VALUE;
var cluster_count = 0;

/**
 * Returns the number of generated payloads, zero to indicate unknown number.
 * The number is used as a hint for progress calculations.
 * 
 * @return {number} The number of generated payloads.
 */
function getNumberOfPayloads() {
        return NUMBER_OF_PAYLOADS;
}

/**
 * Returns true if there are still payloads to generate, false otherwise.
 * 
 * Called before each call to next().
 * 
 * @return {boolean} If there are still payloads to generate.
 */
function hasNext() {
        return (count <= NUMBER_OF_PAYLOADS);
}

/**
 * Returns the next generated payload.
 * 
 * This method is called while hasNext() returns true.
 * 
 * @return {string} The next generated payload.
 */
function next() {
        ++cluster_count;
        payload = wordlist[count-1];
        if (cluster_count == 5){
                ++count;
                cluster_count = 0;
        }
        return payload;
}

/**
 * Resets the internal state of the payload generator, as if no calls to
 * hasNext() or next() have been previously made.
 * 
 * Normally called once the method hasNext() returns false and while payloads
 * are still needed.
 */
function reset() {
        count = INITIAL_VALUE;
}

/**
 * Releases any resources used for generation of payloads (for example, a file).
 * 
 * Called once the payload generator is no longer needed.
 */
function close() {
}
