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
const WORDLIST_PATH = '/path/to/your/wordlist/file';
const wordlist = readWordlistJava(WORDLIST_PATH);

// --- Auxiliary variables/constants for payload generation. ---
// We synchronize based on the length of the shortest list, but ensure we don't exceed 101.
var NUMBER_OF_PAYLOADS = 101; 
var INITIAL_VALUE = 1;
var count = INITIAL_VALUE;

/**
 * Returns the number of generated payloads.
 * @return {number} The number of generated payloads.
 */
function getNumberOfPayloads() {
    // We synchronize with the loaded wordlist length.
    return Math.min(NUMBER_OF_PAYLOADS, wordlist.length);
}

/**
 * Returns true if there are still payloads to generate, false otherwise.
 * @return {boolean} If there are still payloads to generate.
 */
function hasNext() {
    return (count <= NUMBER_OF_PAYLOADS && (count - 1) < wordlist.length);
}

/**
 * Returns the next generated payload.
 * @return {string} The next generated payload.
 */
function next() {
    const currentWord = wordlist[count - 1];
    
    // Construct the combined payload string as requested:
    // payload1 = count (1-101)
    // payload2 = wordlist[count-1]
    const payload = `${count}\n\nusername=${currentWord}&password=glatyglatyglatyglatyglatyglatyglatyglatyglatyglatyglatyglatyglatyglatyglatyglatyglatyglatyglatyglaty`;
    
    count++;
    return payload;
}

/**
 * Resets the internal state of the payload generator.
 */
function reset() {
    count = INITIAL_VALUE;
}

/**
 * Releases any resources used for generation of payloads.
 */
function close() {
    // No resources to release.
}
