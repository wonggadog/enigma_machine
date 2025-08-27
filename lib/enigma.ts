// Enigma Machine Implementation
export interface Rotor {
  wiring: string;
  notch: string;
  position: number;
}

export interface EnigmaConfig {
  rotors: [number, number, number]; // Which rotors to use (1-5)
  rotorPositions: [number, number, number]; // Starting positions (0-25)
  ringSettings: [number, number, number]; // Ring settings (0-25)
  plugboard: string[]; // Plugboard pairs
}

export class EnigmaMachine {
  private rotors: Rotor[];
  private reflector: string;
  private plugboard: Map<string, string>;

  // Standard rotor wirings (simplified)
  private static readonly ROTOR_WIRINGS = {
    1: "EKMFLGDQVZNTOWYHXUSPAIBRCJ",
    2: "AJDKSIRUXBLHWTMCQGZNPYFVOE",
    3: "BDFHJLCPRTXVZNYEIWGAKMUSQO",
    4: "ESOVPZJAYQUIRHXLNFTGKDCMWB",
    5: "VZBRGITYUPSDNHLXAWMJQOFECK"
  };

  private static readonly ROTOR_NOTCHES = {
    1: "Q", // Q
    2: "E", // E
    3: "V", // V
    4: "J", // J
    5: "Z"  // Z
  };

  // Standard reflector wirings
  private static readonly REFLECTOR_B = "YRUHQSLDPXNGOKMIEBFZCWVJAT";

  constructor(config: EnigmaConfig) {
    this.rotors = config.rotors.map((rotorNum, index) => ({
      wiring: EnigmaMachine.ROTOR_WIRINGS[rotorNum as keyof typeof EnigmaMachine.ROTOR_WIRINGS],
      notch: EnigmaMachine.ROTOR_NOTCHES[rotorNum as keyof typeof EnigmaMachine.ROTOR_NOTCHES],
      position: config.rotorPositions[index]
    }));

    this.reflector = EnigmaMachine.REFLECTOR_B;
    this.plugboard = new Map();
    
    // Set up plugboard
    config.plugboard.forEach(pair => {
      if (pair.length === 2) {
        this.plugboard.set(pair[0], pair[1]);
        this.plugboard.set(pair[1], pair[0]);
      }
    });
  }

  private rotateRotors(): void {
    // Check if middle rotor is at notch position
    const shouldDoubleStep = this.rotors[1].position === this.getNotchPosition(this.rotors[1].notch);
    
    // Check if right rotor is at notch position
    const shouldStepRight = this.rotors[2].position === this.getNotchPosition(this.rotors[2].notch);
    
    // Step rotors
    if (shouldDoubleStep) {
      this.rotors[0].position = (this.rotors[0].position + 1) % 26;
      this.rotors[1].position = (this.rotors[1].position + 1) % 26;
    } else if (shouldStepRight) {
      this.rotors[1].position = (this.rotors[1].position + 1) % 26;
    }
    
    this.rotors[2].position = (this.rotors[2].position + 1) % 26;
  }

  private getNotchPosition(notch: string): number {
    return notch.charCodeAt(0) - 65; // Convert A-Z to 0-25
  }

  private substitute(char: string): string {
    const charCode = char.charCodeAt(0) - 65;
    if (charCode < 0 || charCode > 25) return char;

    // Apply plugboard
    let result = this.plugboard.get(char) || char;
    let resultCode = result.charCodeAt(0) - 65;

    // Forward through rotors
    for (let i = 2; i >= 0; i--) {
      const rotor = this.rotors[i];
      const shiftedCode = (resultCode + rotor.position) % 26;
      const substituted = rotor.wiring.charCodeAt(shiftedCode) - 65;
      resultCode = (substituted - rotor.position + 26) % 26;
    }

    // Through reflector
    resultCode = this.reflector.charCodeAt(resultCode) - 65;

    // Backward through rotors
    for (let i = 0; i < 3; i++) {
      const rotor = this.rotors[i];
      const shiftedCode = (resultCode + rotor.position) % 26;
      const substituted = rotor.wiring.indexOf(String.fromCharCode(65 + shiftedCode));
      resultCode = (substituted - rotor.position + 26) % 26;
    }

    // Apply plugboard again
    result = String.fromCharCode(65 + resultCode);
    return this.plugboard.get(result) || result;
  }

  public encrypt(text: string): string {
    let result = '';
    
    for (const char of text.toUpperCase()) {
      if (char >= 'A' && char <= 'Z') {
        this.rotateRotors();
        result += this.substitute(char);
      } else {
        result += char; // Keep non-alphabetic characters
      }
    }
    
    return result;
  }

  public decrypt(text: string): string {
    // For Enigma, encryption and decryption are the same process
    return this.encrypt(text);
  }

  public reset(): void {
    // Reset rotor positions to initial state
    // This would need to be implemented based on the original config
  }
}

// Default configuration
export const defaultConfig: EnigmaConfig = {
  rotors: [1, 2, 3],
  rotorPositions: [0, 0, 0], // A, A, A
  ringSettings: [0, 0, 0],
  plugboard: []
}; 