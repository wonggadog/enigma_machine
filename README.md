# Enigma Machine Simulator

A spy-themed Enigma machine simulator built with Next.js and TypeScript. This application recreates the famous German encryption device used during World War II.

## Features

- **Authentic Enigma Logic**: Implements the actual rotor-based encryption algorithm
- **Spy-Themed UI**: Dark, terminal-style interface with green text and glowing effects
- **Configurable Rotors**: Choose from 5 different rotors and set their positions
- **Real-time Encryption/Decryption**: Instant message processing
- **Vercel Ready**: Optimized for deployment on Vercel

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd enigma_machine
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. **Configure the Machine**:
   - Select rotor types (1-5) for each of the three rotors
   - Set starting positions (A-Z) for each rotor
   - Configure plugboard connections (coming soon)

2. **Encrypt/Decrypt Messages**:
   - Enter your message in the input field
   - Click "ENCRYPT" to encrypt or "DECRYPT" to decrypt
   - The result will appear in the output field

3. **Important Notes**:
   - For Enigma machines, encryption and decryption use the same process
   - Both sender and receiver must use identical machine settings
   - Only alphabetic characters are processed; numbers and symbols are preserved

## Deployment to Vercel

1. Push your code to a GitHub repository
2. Connect your repository to Vercel
3. Deploy with the default Next.js settings
4. Your Enigma machine will be live!

## Technical Details

- **Framework**: Next.js 14 with TypeScript
- **Styling**: Tailwind CSS with custom spy theme
- **Encryption**: Custom Enigma algorithm implementation
- **Deployment**: Vercel-optimized configuration

## Historical Context

The Enigma machine was an encryption device used extensively by Nazi Germany during World War II. It used a complex system of rotors to scramble messages, making them nearly impossible to decrypt without knowing the exact machine settings.

This simulator recreates the basic functionality of the Enigma machine for educational and historical purposes.

## License

MIT License - Feel free to use this project for educational purposes.

---

**⚠️ WARNING**: This is a simulation for educational purposes only. Do not use for actual secure communications. 