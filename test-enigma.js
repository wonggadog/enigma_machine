// Simple test for Enigma machine functionality
const { EnigmaMachine, defaultConfig } = require('./lib/enigma.ts');

// Test configuration
const testConfig = {
  ...defaultConfig,
  rotors: [1, 2, 3],
  rotorPositions: [0, 0, 0], // A, A, A
  plugboard: []
};

// Create Enigma machine
const enigma = new EnigmaMachine(testConfig);

// Test message
const testMessage = "HELLO WORLD";

console.log("Testing Enigma Machine...");
console.log("Original message:", testMessage);

// Encrypt
const encrypted = enigma.encrypt(testMessage);
console.log("Encrypted:", encrypted);

// Decrypt (should be the same as original)
const decrypted = enigma.decrypt(encrypted);
console.log("Decrypted:", decrypted);

console.log("Test completed!"); 