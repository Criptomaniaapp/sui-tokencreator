# 🚀 SUI Token Creator - Open Source Frontend

A professional, production-ready Next.js frontend for creating native SUI tokens using the SUILab API. This dApp provides a beautiful, user-friendly interface for deploying custom tokens on the SUI blockchain.

![Version](https://img.shields.io/badge/version-2.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Next.js](https://img.shields.io/badge/Next.js-15.5.7-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)

---

## 📋 Table of Contents

- [Features](#-features)
- [Prerequisites](#-prerequisites)
- [Installation](#-installation)
- [Configuration](#-configuration)
  - [Environment Variables](#environment-variables)
  - [Pinata Cloud Setup](#pinata-cloud-setup)
  - [Fee Configuration](#fee-configuration)
- [Deployment](#-deployment)
  - [Deploy to Vercel](#deploy-to-vercel)
  - [Other Platforms](#other-platforms)
- [Usage](#-usage)
- [API Integration](#-api-integration)
- [Customization](#-customization)
- [Tech Stack](#-tech-stack)
- [FAQ](#-faq)
- [License](#-license)

---

## ✨ Features

- ✅ **Modern UI/UX** - Premium glassmorphism design with smooth animations
- ✅ **SUI Wallet Integration** - Seamless wallet connection using `@mysten/dapp-kit`
- ✅ **IPFS Image Upload** - Decentralized token icon storage via Pinata Cloud
- ✅ **Automatic Fee Handling** - Platform fee (2 SUI) + Developer fee (customizable) + Network fee
- ✅ **Real-time Balance Check** - Validates sufficient funds before transaction
- ✅ **Transaction Signing** - Secure transaction execution through user's wallet
- ✅ **Comprehensive Error Handling** - Clear error messages and status updates
- ✅ **Responsive Design** - Works perfectly on desktop, tablet, and mobile
- ✅ **TypeScript** - Full type safety throughout the application
- ✅ **SEO Optimized** - Proper meta tags and semantic HTML

---

## 📦 Prerequisites

Before you begin, ensure you have:

- **Node.js** 18.x or higher ([Download](https://nodejs.org/))
- **npm** or **yarn** package manager
- **Pinata Cloud Account** ([Sign up](https://pinata.cloud/))
- **SUILab API Key** ([Request here](https://docs.suilab.fun/apikey/requestapikey))
- **SUI Wallet** browser extension ([Install](https://chrome.google.com/webstore/detail/sui-wallet))

---

## 🔧 Installation

### Step 1: Clone or Download the Repository

```bash
# If you have git
git clone https://github.com/Criptomaniaapp/sui-tokencreator.git
cd frontend-nextjs

# Or download and extract the ZIP file
```

### Step 2: Install Dependencies

```bash
npm install
```

This will install all required packages including:
- Next.js 15
- React 18
- TypeScript
- Tailwind CSS
- @mysten/dapp-kit & @mysten/sui
- And other dependencies

### Step 3: Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Then edit `.env` with your configuration (see [Configuration](#-configuration) section below).

### Step 4: Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## ⚙️ Configuration

### Environment Variables

Edit your `.env` file with the following variables:

```env
# ========== API CONFIGURATION ==========
# URL of the SUILab Token Publisher API
API_ENDPOINT=https://apikey.suilab.fun/api/publish/token

# Your API Key (obtain from SUILab)
API_KEY=YOUR_API_KEY_HERE

# ========== DEVELOPER CONFIGURATION ==========
# Your SUI wallet address (where you'll receive developer fees)
DEV_WALLET=0xYOUR_WALLET_ADDRESS_HERE

# Your developer fee in SUI (e.g., 3 = 3 SUI per token created)
DEV_FEE=3

# Platform fee (informational - charged by the API automatically)
PLATFORM_FEE=2

# Estimated network fee (informational - varies per transaction)
NETWORK_FEE=0.05

# ========== SUI NETWORK ==========
# Network: mainnet, testnet, or devnet
NEXT_PUBLIC_SUI_NETWORK=mainnet

# ========== PINATA CLOUD ==========
# Your Pinata API credentials (for IPFS image upload)
PINATA_API_KEY=YOUR_PINATA_API_KEY
PINATA_SECRET_API_KEY=YOUR_PINATA_SECRET_KEY

# Pinata IPFS Gateway URL
NEXT_PUBLIC_GATEWAY_URL=https://gateway.pinata.cloud/ipfs/
```

### Pinata Cloud Setup

Pinata Cloud is used to store token icons on IPFS (decentralized storage).

#### Step 1: Create a Pinata Account

1. Go to [https://pinata.cloud/](https://pinata.cloud/)
2. Click **"Sign Up"** and create a free account
3. Verify your email address

#### Step 2: Generate API Keys

1. Log in to your Pinata dashboard
2. Navigate to **"API Keys"** in the sidebar
3. Click **"New Key"** button
4. Configure your API key:
   - **Key Name**: `SUI Token Creator` (or any name you prefer)
   - **Permissions**: Enable **"pinFileToIPFS"**
   - Click **"Create Key"**
5. **IMPORTANT**: Copy both the **API Key** and **API Secret** immediately
   - You won't be able to see the secret again!
6. Paste them into your `.env` file:
   ```env
   PINATA_API_KEY=your_api_key_here
   PINATA_SECRET_API_KEY=your_secret_key_here
   ```

#### Step 3: Test the Upload

After configuring Pinata:
1. Run your development server: `npm run dev`
2. Connect your wallet
3. Try uploading a test image
4. If successful, you'll see "Image uploaded to IPFS successfully"

### Fee Configuration

#### Understanding the Fee Structure

When a user creates a token, they pay **three types of fees**:

1. **Platform Fee (2 SUI)** 
   - Goes to: SUILab platform (`0xcc1d481c102781f7796ff4ddb83b3122b06704338b194cf1b109544595061261`)
   - **Automatically charged by the API**
   - Cannot be modified or bypassed

2. **Developer Fee (Customizable)**
   - Goes to: Your wallet (specified in `DEV_WALLET`)
   - Amount: Set in `DEV_FEE` (default: 3 SUI)
   - **This is YOUR revenue** for providing the service

3. **Network Fee (~0.05 SUI)**
   - Goes to: SUI blockchain validators
   - Variable amount based on transaction complexity
   - Automatically calculated by the network

#### Setting Your Developer Fee

Edit the `DEV_FEE` in your `.env` file:

```env
# Example: Charge 1 SUI per token creation
DEV_FEE=1

# Example: Charge 5 SUI per token creation
DEV_FEE=5

# Example: No developer fee (only platform + network fees)
DEV_FEE=0
```

**Total User Cost** = Platform Fee (2) + Your Dev Fee + Network Fee (~0.05)

#### ⚠️ Important Notes About Fees

> **WARNING**: The 2 SUI platform fee is **ALWAYS charged** by the API, regardless of what you set in `PLATFORM_FEE`. 
> 
> The `PLATFORM_FEE` variable in `.env` is **informational only** - it's used to display the correct total fee to users in the frontend.
> 
> **Modifying `PLATFORM_FEE` does NOT change the actual fee charged.** The API will always collect 2 SUI for the platform.

#### Fee Display in Frontend

The frontend automatically calculates and displays the total fee:

```
Service Fees
Total Fee: 5.05 SUI
- Platform: 2 SUI (to SUILab)
- Developer: 3 SUI (to your wallet)
- Network: ~0.05 SUI (to validators)
```

---

## 🚀 Deployment

### Deploy to Vercel

Vercel is the recommended platform for deploying Next.js applications (it's made by the same team).

#### Option 1: Deploy via Vercel Dashboard (Easiest)

1. **Push your code to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```

2. **Import to Vercel**
   - Go to [https://vercel.com/](https://vercel.com/)
   - Click **"Add New Project"**
   - Import your GitHub repository
   - Vercel will auto-detect Next.js settings

3. **Configure Environment Variables**
   - In the Vercel project settings, go to **"Environment Variables"**
   - Add all variables from your `.env` file:
     - `API_ENDPOINT`
     - `API_KEY`
     - `DEV_WALLET`
     - `DEV_FEE`
     - `PLATFORM_FEE`
     - `NETWORK_FEE`
     - `NEXT_PUBLIC_SUI_NETWORK`
     - `PINATA_API_KEY`
     - `PINATA_SECRET_API_KEY`
     - `NEXT_PUBLIC_GATEWAY_URL`

4. **Deploy**
   - Click **"Deploy"**
   - Wait for the build to complete (~2-3 minutes)
   - Your app will be live at `https://your-project.vercel.app`

#### Option 2: Deploy via Vercel CLI

```bash
# Install Vercel CLI
npm install -g vercel

# Login to Vercel
vercel login

# Deploy
vercel

# Follow the prompts:
# - Set up and deploy? Yes
# - Which scope? (Select your account)
# - Link to existing project? No
# - Project name? (Enter a name)
# - Directory? ./
# - Override settings? No

# Add environment variables
vercel env add API_ENDPOINT
vercel env add API_KEY
vercel env add DEV_WALLET
vercel env add DEV_FEE
vercel env add PLATFORM_FEE
vercel env add NETWORK_FEE
vercel env add NEXT_PUBLIC_SUI_NETWORK
vercel env add PINATA_API_KEY
vercel env add PINATA_SECRET_API_KEY
vercel env add NEXT_PUBLIC_GATEWAY_URL

# Deploy to production
vercel --prod
```

#### Post-Deployment Checklist

- ✅ Test wallet connection
- ✅ Test image upload to IPFS
- ✅ Test token creation with a small amount
- ✅ Verify fees are displayed correctly
- ✅ Check transaction on [SuiScan](https://suiscan.xyz/)
- ✅ Confirm developer fee arrives in your wallet

### Other Platforms

#### Netlify

```bash
# Build the project
npm run build

# Deploy to Netlify
# 1. Go to https://netlify.com
# 2. Drag and drop the `.next` folder
# 3. Add environment variables in Site Settings
```

#### Railway

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Initialize project
railway init

# Add environment variables
railway variables set API_ENDPOINT=<value>
railway variables set API_KEY=<value>
# ... (add all variables)

# Deploy
railway up
```

#### Docker

```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

```bash
# Build and run
docker build -t sui-token-creator .
docker run -p 3000:3000 --env-file .env sui-token-creator
```

---

## 💡 Usage

### For End Users

1. **Connect Wallet**
   - Click "Connect Wallet" button
   - Select your SUI wallet
   - Approve the connection

2. **Fill Token Details**
   - **Token Name**: Full name (e.g., "Bitcoin")
   - **Symbol**: Ticker symbol (e.g., "BTC")
   - **Decimals**: Usually 9 for SUI tokens
   - **Total Supply**: Total number of tokens (e.g., 1000000)
   - **Description**: Optional description
   - **Token Icon**: Upload an image (JPG, PNG, GIF, WEBP, max 5MB)

3. **Review Fees**
   - Check your SUI balance
   - Ensure you have enough to cover total fees

4. **Create Token**
   - Click "Create Token" button
   - Approve the transaction in your wallet
   - Wait for confirmation
   - View your transaction on SuiScan

### For Developers (You)

1. **Set Your Fee**: Adjust `DEV_FEE` in `.env`
2. **Set Your Wallet**: Add your address to `DEV_WALLET`
3. **Deploy**: Follow deployment instructions above
4. **Share**: Give users your deployed URL
5. **Earn**: Receive your fee for each token created

---

## 🔌 API Integration

This frontend integrates with the SUILab Token Publisher API.

### API Endpoint

```
POST https://apikey.suilab.fun/api/publish/token
```

### Request Format

```json
{
  "name": "Bitcoin",
  "symbol": "BTC",
  "decimals": 9,
  "totalSupply": "1000000",
  "description": "A test token",
  "iconUrl": "https://gateway.pinata.cloud/ipfs/Qm...",
  "walletAddress": "0x...",
  "devFee": 3,
  "devWallet": "0x..."
}
```

### Response Format

```json
{
  "success": true,
  "transactionBlock": "base64_encoded_transaction",
  "message": "Token created successfully"
}
```

### Authentication

Include your API key in the request header:

```
x-api-key: YOUR_API_KEY
```

---

## 🎨 Customization

### Branding

#### Change Colors

Edit `tailwind.config.js`:

```javascript
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: {
          400: '#your-color',
          500: '#your-color',
          600: '#your-color',
        },
        secondary: {
          500: '#your-color',
          600: '#your-color',
        },
      },
    },
  },
};
```

#### Change Logo/Title

Edit `app/page.tsx`:

```tsx
<h1 className="text-4xl md:text-5xl lg:text-6xl font-bold...">
  Your App Name
</h1>
```

#### Change Footer

Edit `app/page.tsx` (line ~488):

```tsx
<div className="mt-8 text-center text-gray-500 text-sm">
  Powered by <a href="https://your-site.com">Your Brand</a>
</div>
```

### Styling

- **Global Styles**: `app/globals.css`
- **Component Styles**: Inline Tailwind classes in `app/page.tsx`
- **Animations**: Defined in `tailwind.config.js`

### Adding Features

The codebase is well-structured for extensions:

- **New API Routes**: Add files to `app/api/`
- **New Components**: Create files in `components/`
- **New Pages**: Add files to `app/`

---

## 🛠️ Tech Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| **Next.js** | 15.5.7 | React framework with SSR/SSG |
| **React** | 18.3.1 | UI library |
| **TypeScript** | 5.0 | Type safety |
| **Tailwind CSS** | 3.4 | Utility-first CSS framework |
| **@mysten/dapp-kit** | 0.14.0 | SUI wallet integration |
| **@mysten/sui** | 1.14.0 | SUI blockchain SDK |
| **@tanstack/react-query** | 5.59.0 | Data fetching & caching |
| **Lucide React** | 0.555.0 | Icon library |
| **Pinata SDK** | - | IPFS file upload |

---

## ❓ FAQ

### Q: Can I change the platform fee?

**A:** No. The 2 SUI platform fee is hardcoded in the SUILab API and cannot be modified. The `PLATFORM_FEE` variable in `.env` is only for display purposes.

### Q: Can I set my developer fee to 0?

**A:** Yes. Set `DEV_FEE=0` in your `.env` file. Users will only pay the platform fee (2 SUI) + network fee.

### Q: What if I don't have a Pinata account?

**A:** You must create a Pinata account to enable image uploads. It's free and takes 2 minutes. Alternatively, you can modify the code to use a different IPFS provider.

### Q: Can I use this on testnet?

**A:** Yes. Change `NEXT_PUBLIC_SUI_NETWORK=testnet` in your `.env` file. Make sure your API endpoint also supports testnet.

### Q: How do I get a SUILab API key?

**A:** Request your API key at [https://docs.suilab.fun/apikey/requestapikey](https://docs.suilab.fun/apikey/requestapikey).

### Q: The transaction failed. What should I do?

**A:** Common issues:
- Insufficient balance (need Platform + Dev + Network fees)
- Wrong network (mainnet vs testnet)
- Invalid API key
- Pinata upload failed

Check the browser console for detailed error messages.

### Q: Can I white-label this completely?

**A:** Yes! This is open-source. You can modify all branding, colors, text, and even the footer link. Just keep the core API integration intact.

### Q: How do I update to a newer version?

**A:** 
```bash
npm update
npm run build
```

Then redeploy to your hosting platform.

---

## 📄 License

MIT License - Free to use, modify, and distribute.

```
MIT License

Copyright (c) 2024 SUILab

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 🤝 Support

- **Documentation**: This README
- **Issues**: Open an issue on GitHub
- **SUILab**: [https://suilab.fun](https://suilab.fun)
- **SUI Docs**: [https://docs.sui.io](https://docs.sui.io)

---

## 🌟 Credits

Built with ❤️ using:
- [SUILab API](https://suilab.fun)
- [SUI Blockchain](https://sui.io)
- [Next.js](https://nextjs.org)
- [Pinata Cloud](https://pinata.cloud)

---

**Happy Token Creating! 🚀**
