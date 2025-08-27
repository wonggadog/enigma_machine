# 🤖 Free AI Setup Guide for Enigma Machine

## Option 1: Hugging Face (Recommended - Easiest)

### Step 1: Create Account
1. Go to [huggingface.co](https://huggingface.co)
2. Click "Sign Up" and create a free account
3. Verify your email

### Step 2: Get Your API Token
1. Go to [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens)
2. Click "New token"
3. Give it a name like "Enigma Machine"
4. Select "Read" permissions
5. Click "Generate token"
6. **Copy the token** (it starts with "hf_")

### Step 3: Update Your Code
Replace line 107 in `pages/index.tsx`:
```typescript
'Authorization': 'Bearer YOUR_TOKEN_HERE' // Replace with your real token
```

**Example:**
```typescript
'Authorization': 'Bearer hf_abc123def456ghi789...'
```

---

## Option 2: OpenAI (Free Tier - Limited)

### Step 1: Create Account
1. Go to [platform.openai.com](https://platform.openai.com)
2. Sign up for a free account
3. Add payment method (required, but you get $5 free credit)

### Step 2: Get API Key
1. Go to [platform.openai.com/api-keys](https://platform.openai.com/api-keys)
2. Click "Create new secret key"
3. **Copy the key** (it starts with "sk-")

### Step 3: Update Code
Replace the Hugging Face code with:
```typescript
const response = await fetch('https://api.openai.com/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_OPENAI_KEY_HERE'
  },
  body: JSON.stringify({
    model: 'gpt-3.5-turbo',
    messages: [{
      role: 'user',
      content: `Create a natural, grammatically correct English sentence that contains the letters ${encryptedCode.split('').join(', ')} as capital letters at the beginning of words, scattered randomly throughout the sentence. The sentence should make perfect sense and be about 20-30 words long.`
    }],
    max_tokens: 100,
    temperature: 0.8
  })
});
```

---

## Option 3: Local AI (Completely Free)

### Install Ollama
1. Go to [ollama.ai](https://ollama.ai)
2. Download for your OS (Windows/Mac/Linux)
3. Install and run

### Use Local Model
```bash
# Install a small model
ollama pull llama2:7b

# Or even smaller
ollama pull tinyllama:1b
```

### Update Code to Use Local AI
```typescript
const response = await fetch('http://localhost:11434/api/generate', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    model: 'llama2:7b',
    prompt: `Create a natural, grammatically correct English sentence that contains the letters ${encryptedCode.split('').join(', ')} as capital letters at the beginning of words, scattered randomly throughout the sentence.`,
    stream: false
  })
});
```

---

## 🎯 **Recommended: Start with Hugging Face**

**Why Hugging Face is best:**
- ✅ Completely free
- ✅ No credit card required
- ✅ Good quality models
- ✅ Easy setup
- ✅ No usage limits (reasonable use)

**Steps to get started:**
1. Sign up at [huggingface.co](https://huggingface.co)
2. Get your token from settings
3. Replace `'Bearer hf_demo'` with your real token
4. Test it!

**Your token will look like:** `hf_abc123def456ghi789jkl012mno345pqr678stu901vwx234yz`

---

## 🔧 **Testing Your AI**

Once you have your token, test it by:
1. Running your Enigma machine
2. Encrypting a message
3. Clicking "🤖 Generate AI Message"
4. You should see "🤖 AI is generating your hidden message..." briefly
5. Then get a real AI-generated sentence!

---

## 🚨 **Security Note**

Never commit your API tokens to public repositories. For production, use environment variables:

```typescript
'Authorization': `Bearer ${process.env.NEXT_PUBLIC_HF_TOKEN}`
```

Then create a `.env.local` file:
```
NEXT_PUBLIC_HF_TOKEN=hf_your_token_here
```

---

## 💡 **Need Help?**

If you get stuck:
1. Check the browser console for errors
2. Make sure your token is correct
3. Try the fallback system (it still works!)
4. Ask for help with specific error messages

**The fallback system will always work even if AI fails!** 🎯 