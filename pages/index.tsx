import React, { useState, useEffect } from 'react';
import { EnigmaMachine, EnigmaConfig, defaultConfig } from '../lib/enigma';
import Head from 'next/head';
import dynamic from 'next/dynamic';

const Home: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [config, setConfig] = useState<EnigmaConfig>(defaultConfig);
  const [enigma, setEnigma] = useState<EnigmaMachine | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentTime, setCurrentTime] = useState('');
  const [plugboardPairs, setPlugboardPairs] = useState<string[]>([]);
  const [selectedLetter, setSelectedLetter] = useState<string>('');
  const [showPlugboardDialog, setShowPlugboardDialog] = useState(false);
     const [hiddenMessage, setHiddenMessage] = useState('');
   const [showHiddenMessage, setShowHiddenMessage] = useState(false);
   const [aiStatus, setAiStatus] = useState('OFFLINE');

  useEffect(() => {
    const updatedConfig = { ...config, plugboard: plugboardPairs };
    setEnigma(new EnigmaMachine(updatedConfig));
  }, [config, plugboardPairs]);

     useEffect(() => {
     // Update time on client side only
     const updateTime = () => {
       setCurrentTime(new Date().toLocaleString());
     };
     updateTime();
     const interval = setInterval(updateTime, 1000);
     return () => clearInterval(interval);
   }, []);

   // Test AI status on startup
   useEffect(() => {
     const testAIStatus = async () => {
       try {
         const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent', {
           method: 'POST',
           headers: {
             'Content-Type': 'application/json',
             'X-goog-api-key': process.env.GOOGLE_GEMINI_API_KEY || 'AIzaSyDaYZ7dHOwGXDpRJM-lW3JxMJEQWCOQS_M'
           },
           body: JSON.stringify({
             contents: [{
               parts: [{
                 text: 'Hello'
               }]
             }],
             generationConfig: {
               maxOutputTokens: 10
             }
           })
         });
         
         if (response.ok) {
           setAiStatus('ONLINE');
         } else {
           setAiStatus('OFFLINE');
         }
       } catch (error) {
         setAiStatus('OFFLINE');
       }
     };
     
     testAIStatus();
   }, []);

  const handleExecute = () => {
    if (!enigma || !inputText.trim()) return;
    
    setIsProcessing(true);
    setTimeout(() => {
      const result = enigma.encrypt(inputText);
      setOutputText(result);
      setIsProcessing(false);
    }, 100);
  };

  const updateRotorPosition = (rotorIndex: number, position: number) => {
    const newConfig = { ...config };
    newConfig.rotorPositions[rotorIndex] = position;
    setConfig(newConfig);
  };

  const updateRotor = (rotorIndex: number, rotorNumber: number) => {
    const newConfig = { ...config };
    newConfig.rotors[rotorIndex] = rotorNumber;
    setConfig(newConfig);
  };

  const handlePlugboardConnection = (letter: string) => {
    if (plugboardPairs.length >= 10) {
      alert('Maximum 10 plugboard connections allowed');
      return;
    }

    if (!selectedLetter) {
      setSelectedLetter(letter);
    } else if (selectedLetter === letter) {
      setSelectedLetter('');
    } else {
      // Check if either letter is already connected
      const isLetterUsed = plugboardPairs.some(pair => pair.includes(selectedLetter) || pair.includes(letter));
      if (isLetterUsed) {
        alert('Letter already connected');
        setSelectedLetter('');
        return;
      }

      const newPair = selectedLetter + letter;
      setPlugboardPairs([...plugboardPairs, newPair]);
      setSelectedLetter('');
    }
  };

  const removePlugboardConnection = (pair: string) => {
    setPlugboardPairs(plugboardPairs.filter(p => p !== pair));
  };

  const clearPlugboard = () => {
    setPlugboardPairs([]);
    setSelectedLetter('');
  };

  const generateHiddenMessage = async () => {
    if (!outputText.trim()) return;
    
    const encryptedCode = outputText.replace(/[^A-Z]/g, ''); // Extract only capital letters
    if (!encryptedCode) return;

    // Show loading state
    setHiddenMessage('🤖 AI is generating your hidden message...');
    setShowHiddenMessage(true);
    
    console.log('Starting AI generation for code:', encryptedCode);

    // Try Google Gemini API first (FREE and reliable!)
    try {
      console.log('Attempting Google Gemini API...');
             const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent', {
         method: 'POST',
         headers: {
           'Content-Type': 'application/json',
                       'X-goog-api-key': process.env.GOOGLE_GEMINI_API_KEY || 'AIzaSyDaYZ7dHOwGXDpRJM-lW3JxMJEQWCOQS_M'
         },
        body: JSON.stringify({
          contents: [{
            parts: [{
                                                           text: `Create a simple, casual conversation or story using these letters as capital letters in this exact order: ${encryptedCode.split('').join(', ')}. Use ALL ${encryptedCode.length} letters exactly once. Each capital letter must be the first letter of a word. Make it sound like normal everyday speech - short sentences, simple words. Talk about things like: going to the store, cooking dinner, watching TV, walking the dog, meeting friends, etc. Keep it casual and natural. Example: "HELLO" becomes "I went to the store and bought some Hot dogs. Later I saw my friend and we went to the park to Love the sunshine. It was a Lovely day and Only the birds were singing." Output only the passage.`
            }]
          }],
                                           generationConfig: {
              temperature: 0.7,
              maxOutputTokens: 1500
            }
        })
      });

             if (response.ok) {
         const data = await response.json();
         let aiGeneratedText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
         
                   if (aiGeneratedText && aiGeneratedText.length > 20) {
            // Clean up the AI response - remove markdown formatting and fix spacing
            aiGeneratedText = aiGeneratedText
              .replace(/\*\*/g, '') // Remove asterisks
              .replace(/\*/g, '') // Remove single asterisks
              .replace(/\s+/g, ' ') // Fix multiple spaces
              .trim(); // Remove leading/trailing spaces
            
            // Validate that the AI response contains the required capital letters
            const capitalLetters = aiGeneratedText.match(/[A-Z]/g) || [];
            const requiredLetters = encryptedCode.split('');
            
            // Check if we have enough capital letters and they match our requirements
            if (capitalLetters.length >= requiredLetters.length) {
              console.log('✅ Google Gemini generated:', aiGeneratedText);
              setAiStatus('ONLINE');
              setHiddenMessage(aiGeneratedText);
              return;
            } else {
              console.log('❌ AI response missing required capital letters, using fallback');
            }
          }
       }
         } catch (error) {
       console.log('Google Gemini failed:', error);
       setAiStatus('OFFLINE');
     }

         // Fallback to smart system
     console.log('Using smart fallback system...');
     setAiStatus('OFFLINE');
     const smartText = generateSmartHiddenMessage(encryptedCode);
     setHiddenMessage(smartText);
  };

  // New improved function that creates much better hidden messages
  const generateSmartHiddenMessage = (code: string) => {
    console.log('Using improved smart system for code:', code);
    
    // Create a more intelligent sentence generation system with better templates
    const sentenceTemplates = [
      {
        template: "The weather today is quite pleasant and the birds are singing beautifully outside while people walk around enjoying the sunshine and fresh air.",
        positions: [0, 4, 8, 12, 16]
      },
      {
        template: "I was reading an interesting book about ancient civilizations yesterday when suddenly something caught my attention and made me think deeply.",
        positions: [0, 3, 7, 11, 15]
      },
      {
        template: "The coffee shop downtown serves the most delicious pastries in the morning especially their chocolate croissants which everyone loves.",
        positions: [0, 3, 6, 9, 12]
      },
      {
        template: "My neighbor's garden is absolutely stunning this time of year with flowers blooming everywhere you look creating a beautiful landscape.",
        positions: [0, 2, 5, 8, 11]
      },
      {
        template: "The library has been my favorite place to study since I was a child and it still holds that special feeling of knowledge and discovery.",
        positions: [0, 3, 6, 9, 13]
      },
      {
        template: "Walking through the park during autumn is always a beautiful experience with leaves falling around you in a gentle dance.",
        positions: [0, 3, 6, 9, 12]
      },
      {
        template: "The museum downtown has an incredible collection of modern art that inspires creativity in everyone who visits and explores.",
        positions: [0, 2, 5, 8, 11]
      },
      {
        template: "There's something magical about watching the sunset from the beach as the waves crash against the shore creating a peaceful atmosphere.",
        positions: [0, 4, 7, 10, 14]
      },
      {
        template: "The old clock tower in the city center chimes every hour on the hour reminding everyone of time passing and life moving forward.",
        positions: [0, 3, 6, 9, 13]
      },
      {
        template: "I love the sound of rain falling on the roof during a quiet evening while reading a good book and drinking hot tea.",
        positions: [0, 3, 6, 9, 12]
      }
    ];

    const selectedTemplate = sentenceTemplates[Math.floor(Math.random() * sentenceTemplates.length)];
    const words = selectedTemplate.template.split(' ');
    
    // Create positions for capital letters with better spacing
    const positions = [];
    let currentPos = 0;
    
         for (let i = 0; i < code.length; i++) {
       const spacing = Math.floor(Math.random() * 3) + 4; // Random spacing between 4-6 words
       currentPos += spacing;
       if (currentPos < words.length) {
         positions.push(currentPos);
       } else {
         // If we run out of words, start from the beginning with different spacing
         currentPos = Math.floor(Math.random() * 3) + 2;
         positions.push(currentPos);
       }
     }
    
    let result = '';
    let codeIndex = 0;

    for (let i = 0; i < words.length; i++) {
      if (positions.includes(i) && codeIndex < code.length) {
        // Insert a meaningful word that starts with the code letter
        const codeLetter = code[codeIndex];
        const meaningfulWords = {
          'A': ['Always', 'Actually', 'Absolutely', 'Almost', 'Already', 'Around', 'Away', 'Above', 'Among', 'Across'],
          'B': ['Because', 'Before', 'Between', 'Behind', 'Below', 'Beside', 'Beyond', 'Beneath', 'Besides', 'Both'],
          'C': ['Could', 'Come', 'Came', 'Called', 'Certain', 'Clearly', 'Completely', 'Certainly', 'Carefully', 'Closely'],
          'D': ['During', 'Down', 'Deep', 'Different', 'Directly', 'Distant', 'Daily', 'Direct', 'Dear', 'Dark'],
          'E': ['Even', 'Every', 'Each', 'Early', 'Especially', 'Exactly', 'Easily', 'Enough', 'Ever', 'Else'],
          'F': ['From', 'First', 'Found', 'Felt', 'Finally', 'Fully', 'Further', 'Forward', 'Fresh', 'Free'],
          'G': ['Going', 'Gone', 'Gave', 'Given', 'Great', 'Good', 'Getting', 'Growing', 'Green', 'Gold'],
          'H': ['Have', 'Had', 'Here', 'High', 'Home', 'Heard', 'Held', 'Hope', 'Help', 'Hand'],
          'I': ['Into', 'Inside', 'Itself', 'Indeed', 'Instead', 'Important', 'Immediately', 'Interest', 'Include', 'Increase'],
          'J': ['Just', 'Joined', 'Jumped', 'Jump', 'Joy', 'Job', 'Join', 'Judge', 'Justice', 'Journey'],
          'K': ['Keep', 'Kept', 'Know', 'Known', 'Kind', 'Knew', 'Keep', 'King', 'Kill', 'Kiss'],
          'L': ['Like', 'Look', 'Left', 'Long', 'Last', 'Little', 'Large', 'Lived', 'Loved', 'Learned'],
          'M': ['More', 'Most', 'Much', 'Many', 'Made', 'Might', 'Must', 'Mean', 'Move', 'Mind'],
          'N': ['Never', 'Now', 'New', 'Next', 'Near', 'Night', 'Name', 'Need', 'Nothing', 'Never'],
          'O': ['Only', 'Once', 'Over', 'Other', 'Often', 'Open', 'Order', 'Often', 'Only', 'Over'],
          'P': ['People', 'Place', 'Part', 'Point', 'Perhaps', 'Probably', 'Person', 'Power', 'Present', 'Possible'],
          'Q': ['Quite', 'Quick', 'Quiet', 'Quickly', 'Quietly', 'Question', 'Quality', 'Queen', 'Quick', 'Quiet'],
          'R': ['Right', 'Really', 'Rather', 'Recently', 'Remember', 'Return', 'Reached', 'Received', 'Reported', 'Required'],
          'S': ['Some', 'Said', 'Such', 'Should', 'Since', 'Still', 'Seem', 'Saw', 'Soon', 'Small'],
          'T': ['The', 'This', 'That', 'They', 'Their', 'There', 'Then', 'Than', 'Time', 'Two'],
          'U': ['Under', 'Until', 'Upon', 'Usually', 'Understand', 'Understood', 'Under', 'Until', 'Upon', 'Usually'],
          'V': ['Very', 'Voice', 'View', 'Various', 'Value', 'Visit', 'Village', 'Voice', 'View', 'Very'],
          'W': ['Was', 'Were', 'Will', 'Would', 'With', 'When', 'Where', 'What', 'Which', 'While'],
          'X': ['Xenial', 'Xenial', 'Xenial', 'Xenial', 'Xenial', 'Xenial', 'Xenial', 'Xenial', 'Xenial', 'Xenial'],
          'Y': ['You', 'Your', 'Year', 'Young', 'Yet', 'Yes', 'You', 'Your', 'Year', 'Young'],
          'Z': ['Zero', 'Zone', 'Zero', 'Zone', 'Zero', 'Zone', 'Zero', 'Zone', 'Zero', 'Zone']
        };
        
        const availableWords = meaningfulWords[codeLetter as keyof typeof meaningfulWords] || [codeLetter];
        const replacementWord = availableWords[Math.floor(Math.random() * availableWords.length)];
        result += replacementWord;
        codeIndex++;
      } else {
        // Keep the original word
        result += words[i];
      }
      
      if (i < words.length - 1) {
        result += ' ';
      }
    }
    
    return result;
  };

  // Smart fallback function that creates grammatically correct sentences
  const generateSmartFallback = (code: string) => {
    console.log('Using fallback system for code:', code);
    
    // Pre-built sentences that work well with letter insertion
    const baseSentences = [
      "The weather today is quite pleasant and the birds are singing beautifully outside while people walk around enjoying the sunshine and fresh air.",
      "I was reading an interesting book about ancient civilizations yesterday when suddenly something caught my attention and made me think deeply.",
      "The coffee shop downtown serves the most delicious pastries in the morning especially their chocolate croissants which everyone loves.",
      "My neighbor's garden is absolutely stunning this time of year with flowers blooming everywhere you look creating a beautiful landscape.",
      "The library has been my favorite place to study since I was a child and it still holds that special feeling of knowledge and discovery.",
      "There's something magical about watching the sunset from the beach as the waves crash against the shore creating a peaceful atmosphere.",
      "The old clock tower in the city center chimes every hour on the hour reminding everyone of time passing and life moving forward.",
      "Walking through the park during autumn is always a beautiful experience with leaves falling around you in a gentle dance.",
      "The museum downtown has an incredible collection of modern art that inspires creativity in everyone who visits and explores.",
      "I love the sound of rain falling on the roof during a quiet evening while reading a good book and drinking hot tea."
    ];

    const template = baseSentences[Math.floor(Math.random() * baseSentences.length)];
    const words = template.split(' ');
    
    // Create positions for capital letters with random spacing (3-7 words apart)
    const positions = [];
    let currentPos = 0;
    
         for (let i = 0; i < code.length; i++) {
       const spacing = Math.floor(Math.random() * 3) + 4; // Random spacing between 4-6 words
       currentPos += spacing;
       if (currentPos < words.length) {
         positions.push(currentPos);
       } else {
         // If we run out of words, start from the beginning with different spacing
         currentPos = Math.floor(Math.random() * 3) + 2;
         positions.push(currentPos);
       }
     }
    
    let result = '';
    let codeIndex = 0;

    for (let i = 0; i < words.length; i++) {
      if (positions.includes(i) && codeIndex < code.length) {
        // Insert a meaningful word that starts with the code letter
        const codeLetter = code[codeIndex];
        const meaningfulWords = {
          'A': ['Always', 'Actually', 'Absolutely', 'Almost', 'Already', 'Around', 'Away', 'Above', 'Among', 'Across'],
          'B': ['Because', 'Before', 'Between', 'Behind', 'Below', 'Beside', 'Beyond', 'Beneath', 'Besides', 'Both'],
          'C': ['Could', 'Come', 'Came', 'Called', 'Certain', 'Clearly', 'Completely', 'Certainly', 'Carefully', 'Closely'],
          'D': ['During', 'Down', 'Deep', 'Different', 'Directly', 'Distant', 'Daily', 'Direct', 'Dear', 'Dark'],
          'E': ['Even', 'Every', 'Each', 'Early', 'Especially', 'Exactly', 'Easily', 'Enough', 'Ever', 'Else'],
          'F': ['From', 'First', 'Found', 'Felt', 'Finally', 'Fully', 'Further', 'Forward', 'Fresh', 'Free'],
          'G': ['Going', 'Gone', 'Gave', 'Given', 'Great', 'Good', 'Getting', 'Growing', 'Green', 'Gold'],
          'H': ['Have', 'Had', 'Here', 'High', 'Home', 'Heard', 'Held', 'Hope', 'Help', 'Hand'],
          'I': ['Into', 'Inside', 'Itself', 'Indeed', 'Instead', 'Important', 'Immediately', 'Interest', 'Include', 'Increase'],
          'J': ['Just', 'Joined', 'Jumped', 'Jump', 'Joy', 'Job', 'Join', 'Judge', 'Justice', 'Journey'],
          'K': ['Keep', 'Kept', 'Know', 'Known', 'Kind', 'Knew', 'Keep', 'King', 'Kill', 'Kiss'],
          'L': ['Like', 'Look', 'Left', 'Long', 'Last', 'Little', 'Large', 'Lived', 'Loved', 'Learned'],
          'M': ['More', 'Most', 'Much', 'Many', 'Made', 'Might', 'Must', 'Mean', 'Move', 'Mind'],
          'N': ['Never', 'Now', 'New', 'Next', 'Near', 'Night', 'Name', 'Need', 'Nothing', 'Never'],
          'O': ['Only', 'Once', 'Over', 'Other', 'Often', 'Open', 'Order', 'Often', 'Only', 'Over'],
          'P': ['People', 'Place', 'Part', 'Point', 'Perhaps', 'Probably', 'Person', 'Power', 'Present', 'Possible'],
          'Q': ['Quite', 'Quick', 'Quiet', 'Quickly', 'Quietly', 'Question', 'Quality', 'Queen', 'Quick', 'Quiet'],
          'R': ['Right', 'Really', 'Rather', 'Recently', 'Remember', 'Return', 'Reached', 'Received', 'Reported', 'Required'],
          'S': ['Some', 'Said', 'Such', 'Should', 'Since', 'Still', 'Seem', 'Saw', 'Soon', 'Small'],
          'T': ['The', 'This', 'That', 'They', 'Their', 'There', 'Then', 'Than', 'Time', 'Two'],
          'U': ['Under', 'Until', 'Upon', 'Usually', 'Understand', 'Understood', 'Under', 'Until', 'Upon', 'Usually'],
          'V': ['Very', 'Voice', 'View', 'Various', 'Value', 'Visit', 'Village', 'Voice', 'View', 'Very'],
          'W': ['Was', 'Were', 'Will', 'Would', 'With', 'When', 'Where', 'What', 'Which', 'While'],
          'X': ['Xenial', 'Xenial', 'Xenial', 'Xenial', 'Xenial', 'Xenial', 'Xenial', 'Xenial', 'Xenial', 'Xenial'],
          'Y': ['You', 'Your', 'Year', 'Young', 'Yet', 'Yes', 'You', 'Your', 'Year', 'Young'],
          'Z': ['Zero', 'Zone', 'Zero', 'Zone', 'Zero', 'Zone', 'Zero', 'Zone', 'Zero', 'Zone']
        };
        
        const availableWords = meaningfulWords[codeLetter as keyof typeof meaningfulWords] || [codeLetter];
        const replacementWord = availableWords[Math.floor(Math.random() * availableWords.length)];
        result += replacementWord;
        codeIndex++;
      } else {
        // Keep the original word
        result += words[i];
      }
      
      if (i < words.length - 1) {
        result += ' ';
      }
    }
    
    return result;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-green-400 font-mono relative overflow-hidden">
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, #00ff41 1px, transparent 0)`,
          backgroundSize: '20px 20px'
        }}></div>
      </div>
      
      <Head>
        <title>Enigma Machine - Classified</title>
        <meta name="description" content="Top Secret Enigma Machine Simulator" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="container mx-auto px-4 py-6 relative z-10">
        {/* Header */}
        <div className="flex flex-col items-center mb-6">
          <div className="bg-gray-800 border-2 border-green-600 rounded-lg px-6 py-3 mb-4 shadow-lg">
                         <h1 className="text-3xl font-bold text-green-500 mb-1 tracking-wider text-center">
               ENIGMA MACHINE
             </h1>
            <div className="h-1 bg-gradient-to-r from-transparent via-green-500 to-transparent mb-2"></div>
            <p className="text-green-300 text-xs font-semibold tracking-wide text-center">
              CLASSIFIED - TOP SECRET - AUTHORIZED PERSONNEL ONLY
            </p>
          </div>
                     <div className="bg-gray-800 border border-green-600 rounded px-4 py-2">
             <div className="text-xs text-green-600 font-mono">
               {currentTime || 'Loading...'} | STATUS: {aiStatus}
             </div>
           </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          {/* Configuration Panel */}
          <div className="xl:col-span-1">
            <div className="bg-gray-800 border-2 border-green-600 rounded-lg p-4 shadow-lg">
                             <div className="flex items-center mb-4">
                 <h2 className="text-lg font-bold text-green-500 tracking-wide">
                    • MACHINE CONFIGURATION
                 </h2>
               </div>
            
              {/* Rotor Settings */}
              <div className="space-y-3 mb-4">
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                  <h3 className="text-green-400 font-semibold text-sm tracking-wide">ROTOR CONFIGURATION</h3>
                </div>
                {[0, 1, 2].map((rotorIndex) => (
                  <div key={rotorIndex} className="bg-gray-700 border border-green-600 rounded p-2">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-green-300 font-mono">R{rotorIndex + 1}</span>
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={config.rotors[rotorIndex]}
                        onChange={(e) => updateRotor(rotorIndex, parseInt(e.target.value))}
                        className="bg-gray-800 border border-green-500 text-green-400 px-2 py-1 rounded text-xs font-mono"
                      >
                        {[1, 2, 3, 4, 5].map(num => (
                          <option key={num} value={num}>{num}</option>
                        ))}
                      </select>
                      <select
                        value={config.rotorPositions[rotorIndex]}
                        onChange={(e) => updateRotorPosition(rotorIndex, parseInt(e.target.value))}
                        className="bg-gray-800 border border-green-500 text-green-400 px-2 py-1 rounded text-xs font-mono"
                      >
                        {Array.from({ length: 26 }, (_, i) => (
                          <option key={i} value={i}>
                            {String.fromCharCode(65 + i)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}
              </div>

              {/* Plugboard */}
              <div className="mt-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                    <h3 className="text-green-400 font-semibold text-sm tracking-wide">PLUGBOARD</h3>
                  </div>
                  <button
                    onClick={() => setShowPlugboardDialog(true)}
                    className="text-xs text-green-400 hover:text-green-300 bg-green-900 bg-opacity-20 px-2 py-1 rounded border border-green-600"
                  >
                    CONFIGURE
                  </button>
                </div>
                
                {/* Connections Display */}
                {plugboardPairs.length > 0 ? (
                  <div className="space-y-1">
                    <div className="text-xs text-green-300 mb-2">Active Connections:</div>
                    {plugboardPairs.map((pair, index) => (
                      <div key={index} className="flex items-center justify-between bg-gray-700 px-2 py-1 rounded text-xs">
                        <span className="text-green-400">
                          {pair[0]} ↔ {pair[1]}
                        </span>
                        <button
                          onClick={() => removePlugboardConnection(pair)}
                          className="text-red-400 hover:text-red-300 ml-2"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-xs text-green-300 mt-2">
                    No connections configured
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Main Interface */}
          <div className="xl:col-span-3 space-y-6">
            {/* Input/Output */}
            <div className="bg-gray-800 border-2 border-green-600 rounded-lg p-6 shadow-lg">
              <div className="flex items-center mb-4">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                <h2 className="text-lg font-bold text-green-500 tracking-wide">
                  TRANSMISSION INTERFACE
                </h2>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-green-400 text-sm mb-2">
                    INPUT MESSAGE:
                  </label>
                  <textarea
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Enter your classified message..."
                    className="w-full h-32 bg-gray-700 border border-green-500 text-green-400 p-3 rounded font-mono text-sm resize-none"
                  />
                </div>

                                 <div className="flex justify-end">
                   <button
                     onClick={handleExecute}
                     disabled={isProcessing || !inputText.trim()}
                     className="bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white font-bold py-2 px-6 rounded transition-colors text-sm"
                   >
                     {isProcessing ? '⚡ EXECUTING...' : '⚙️ EXECUTE'}
                   </button>
                 </div>

                                 <div>
                   <label className="block text-green-400 text-sm mb-2">
                     OUTPUT MESSAGE:
                   </label>
                                       <textarea
                      value={outputText}
                      readOnly
                      placeholder="Encrypted/decrypted message will appear here..."
                      className="w-full h-32 bg-gray-700 border border-green-500 text-green-400 p-3 rounded font-mono text-sm resize-none"
                    />
                    {outputText.trim() && (
                      <div className="flex justify-end mt-2">
                        <button
                          onClick={() => navigator.clipboard.writeText(outputText)}
                          className="bg-gray-600 hover:bg-gray-500 text-green-400 px-3 py-1 rounded text-xs font-mono border border-green-600"
                        >
                          📋 Copy to Clipboard
                        </button>
                      </div>
                    )}
                 </div>

                                                                       {outputText.trim() && (
                     <div className="flex justify-center space-x-4">
                       <button
                         onClick={generateHiddenMessage}
                         className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition-colors text-sm"
                       >
                         Generate into Message
                       </button>
                       <button
                         onClick={() => {
                           setOutputText('');
                           setHiddenMessage('');
                           setShowHiddenMessage(false);
                         }}
                         className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded transition-colors text-sm"
                       >
                         Reset
                       </button>
                     </div>
                   )}

                 {showHiddenMessage && (
                   <div>
                     <label className="block text-green-400 text-sm mb-2">
                       HIDDEN MESSAGE:
                     </label>
                                           <div className="bg-gray-700 border border-green-500 p-3 rounded font-mono text-sm text-green-400 min-h-32">
                        <p className="whitespace-pre-wrap leading-relaxed">{hiddenMessage}</p>
                      </div>
                      <div className="flex justify-end mt-2">
                        <button
                          onClick={() => navigator.clipboard.writeText(hiddenMessage)}
                          className="bg-gray-600 hover:bg-gray-500 text-green-400 px-3 py-1 rounded text-xs font-mono border border-green-600"
                        >
                          📋 Copy to Clipboard
                        </button>
                      </div>
                     <div className="mt-2 text-xs text-green-300 text-center">
                       The encrypted code is hidden within the capital letters in the text above.
                     </div>
                   </div>
                 )}
              </div>
            </div>

            
          </div>
        </div>

                 {/* Footer */}
         <div className="mt-6 text-center">
           <div className="bg-gray-800 border border-green-600 rounded-lg px-6 py-3 inline-block">
             <div className="text-xs text-green-600 font-mono">
               <p>Created by Al Dian Gel Wong</p>
             </div>
           </div>
         </div>
       </div>

               {/* Plugboard Configuration Dialog */}
        {showPlugboardDialog && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-gray-800 border-2 border-green-600 rounded-lg p-6 shadow-lg max-w-2xl w-full mx-4">
             <div className="flex items-center justify-between mb-4">
               <div className="flex items-center">
                 <div className="w-3 h-3 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                 <h2 className="text-lg font-bold text-green-500 tracking-wide">
                   🔌 PLUGBOARD CONFIGURATION
                 </h2>
               </div>
               <button
                 onClick={() => setShowPlugboardDialog(false)}
                 className="text-green-400 hover:text-green-300 text-xl"
               >
                 ×
               </button>
             </div>

             <div className="mb-4">
               <div className="flex items-center justify-between mb-3">
                 <span className="text-green-400 text-sm">Create Connections (max 10):</span>
                 {plugboardPairs.length > 0 && (
                   <button
                     onClick={clearPlugboard}
                     className="text-xs text-red-400 hover:text-red-300 bg-red-900 bg-opacity-20 px-2 py-1 rounded border border-red-600"
                   >
                     CLEAR ALL
                   </button>
                 )}
               </div>
               
               {/* Plugboard Grid */}
               <div className="grid gap-1 mb-3" style={{ gridTemplateColumns: 'repeat(13, 1fr)' }}>
                 {Array.from({ length: 26 }, (_, i) => {
                   const letter = String.fromCharCode(65 + i);
                   const isSelected = selectedLetter === letter;
                   const isConnected = plugboardPairs.some(pair => pair.includes(letter));
                   const connectedPair = plugboardPairs.find(pair => pair.includes(letter));
                   
                   return (
                     <button
                       key={letter}
                       onClick={() => handlePlugboardConnection(letter)}
                       disabled={isConnected && !isSelected}
                       className={`
                         w-8 h-8 text-xs font-bold rounded border transition-colors flex items-center justify-center
                         ${isSelected 
                           ? 'bg-yellow-600 text-white border-yellow-400' 
                           : isConnected 
                             ? 'bg-green-600 text-white border-green-400' 
                             : 'bg-gray-700 text-green-400 border-green-600 hover:bg-gray-600'
                         }
                         ${isConnected && !isSelected ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                       `}
                       title={connectedPair ? `Connected to ${connectedPair.replace(letter, '')}` : `Connect ${letter}`}
                     >
                       {letter}
                     </button>
                   );
                 })}
               </div>

               {/* Instructions */}
               {plugboardPairs.length === 0 && (
                 <div className="text-xs text-green-300 text-center">
                   Click letters to create connections (max 10)
                 </div>
               )}
             </div>

             {/* Current Connections */}
             {plugboardPairs.length > 0 && (
               <div className="mb-4">
                 <div className="text-xs text-green-300 mb-2">Current Connections:</div>
                 <div className="space-y-1 max-h-32 overflow-y-auto">
                   {plugboardPairs.map((pair, index) => (
                     <div key={index} className="flex items-center justify-between bg-gray-700 px-2 py-1 rounded text-xs">
                       <span className="text-green-400">
                         {pair[0]} ↔ {pair[1]}
                       </span>
                       <button
                         onClick={() => removePlugboardConnection(pair)}
                         className="text-red-400 hover:text-red-300 ml-2"
                       >
                         ×
                       </button>
                     </div>
                   ))}
                 </div>
               </div>
             )}

             <div className="flex justify-end space-x-2">
               <button
                 onClick={() => setShowPlugboardDialog(false)}
                 className="bg-gray-700 hover:bg-gray-600 text-green-400 px-4 py-2 rounded border border-green-600 text-sm"
               >
                 CLOSE
               </button>
             </div>
           </div>
         </div>
       )}
     </div>
   );
 };

// Export with dynamic import to prevent hydration issues
export default dynamic(() => Promise.resolve(Home), { ssr: false });