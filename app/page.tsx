'use client';

import { ConnectButton, useCurrentAccount, useSignAndExecuteTransaction, useSuiClient } from '@mysten/dapp-kit';
import { Transaction } from '@mysten/sui/transactions';
import { MIST_PER_SUI } from '@mysten/sui/utils';
import { useState, useRef, useEffect } from 'react';
import { Upload, Loader2, Coins, Image as ImageIcon, Sparkles, CheckCircle2, AlertCircle, Wallet } from 'lucide-react';

interface TokenFormData {
    name: string;
    symbol: string;
    decimals: number;
    totalSupply: string;
    description: string;
    iconUrl: string;
}

interface FeesData {
    platformFee: number;
    devFee: number;
    estimatedNetworkFee: number;
    totalRequired: number;
}

export default function Home() {
    const currentAccount = useCurrentAccount();
    const { mutate: signAndExecuteTransaction } = useSignAndExecuteTransaction();
    const suiClient = useSuiClient();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [formData, setFormData] = useState<TokenFormData>({
        name: '',
        symbol: '',
        decimals: 9,
        totalSupply: '',
        description: '',
        iconUrl: '',
    });

    const [status, setStatus] = useState<{ type: 'success' | 'error' | 'info' | null; message: string }>({
        type: null,
        message: '',
    });

    const [isLoading, setIsLoading] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [userBalance, setUserBalance] = useState<number>(0);
    const [fees, setFees] = useState<FeesData>({
        platformFee: 2,
        devFee: 3,
        estimatedNetworkFee: 0.05,
        totalRequired: 5.05,
    });
    const [isLoadingFees, setIsLoadingFees] = useState(true);

    // Fetch fees when component loads
    useEffect(() => {
        const fetchFees = async () => {
            try {
                const response = await fetch('/api/get-fees');
                const data = await response.json();

                if (data.success) {
                    setFees({
                        platformFee: data.platformFee,
                        devFee: data.devFee,
                        estimatedNetworkFee: data.estimatedNetworkFee,
                        totalRequired: data.totalRequired,
                    });
                }
            } catch (error) {
                console.error('Error fetching fees:', error);
                // Keep default values
            } finally {
                setIsLoadingFees(false);
            }
        };

        fetchFees();
    }, []);

    // Fetch user balance when account changes
    useEffect(() => {
        const fetchBalance = async () => {
            if (!currentAccount) {
                setUserBalance(0);
                return;
            }

            try {
                const balance = await suiClient.getBalance({
                    owner: currentAccount.address,
                });
                setUserBalance(Number(balance.totalBalance) / Number(MIST_PER_SUI));
            } catch (error) {
                console.error('Error fetching balance:', error);
                setUserBalance(0);
            }
        };

        fetchBalance();
    }, [currentAccount, suiClient]);

    // --- Pinata Cloud Logic ---
    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        if (!allowedTypes.includes(file.type)) {
            setStatus({ type: 'error', message: 'Invalid file type. Only JPG, PNG, GIF, WEBP allowed' });
            return;
        }

        // Validate size (5MB)
        if (file.size > 5 * 1024 * 1024) {
            setStatus({ type: 'error', message: 'File too large. Maximum size is 5MB' });
            return;
        }

        // Immediate preview
        const objectUrl = URL.createObjectURL(file);
        setPreviewUrl(objectUrl);
        setIsUploading(true);

        try {
            const data = new FormData();
            data.set('file', file);

            const res = await fetch('/api/upload', {
                method: 'POST',
                body: data,
            });

            const json = await res.json();
            if (!json.success) throw new Error(json.error);

            setFormData(prev => ({ ...prev, iconUrl: json.url }));
            setStatus({ type: 'success', message: 'Image uploaded to IPFS successfully' });
        } catch (error: any) {
            console.error(error);
            setStatus({ type: 'error', message: error.message || 'Error uploading image' });
            setPreviewUrl(null);
        } finally {
            setIsUploading(false);
        }
    };

    // --- Token Logic ---
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!currentAccount) return;

        // Validate balance before proceeding
        if (userBalance < fees.totalRequired) {
            setStatus({
                type: 'error',
                message: `Insufficient balance. You need at least ${fees.totalRequired.toFixed(2)} SUI (Platform: ${fees.platformFee} SUI + Dev: ${fees.devFee} SUI + Network: ~${fees.estimatedNetworkFee} SUI). Current balance: ${userBalance.toFixed(4)} SUI`,
            });
            return;
        }

        setIsLoading(true);
        setStatus({ type: 'info', message: 'Compiling smart contract...' });

        try {
            // Call your secure internal endpoint
            const response = await fetch('/api/create-token', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    ...formData,
                    walletAddress: currentAccount.address,
                }),
            });

            const data = await response.json();

            if (!data.success) {
                throw new Error(data.error || 'Token creation failed');
            }

            setStatus({ type: 'info', message: 'Transaction ready. Please sign in your wallet...' });

            const tx = Transaction.from(data.transactionBlock);
            signAndExecuteTransaction(
                { transaction: tx },
                {
                    onSuccess: (result) => {
                        const network = process.env.NEXT_PUBLIC_SUI_NETWORK || 'devnet';
                        const explorerUrl = network === 'mainnet'
                            ? `https://suiscan.xyz/mainnet/tx/${result.digest}`
                            : `https://suiscan.xyz/${network}/tx/${result.digest}`;

                        setStatus({
                            type: 'success',
                            message: `Token Created Successfully! View transaction: ${explorerUrl}`,
                        });

                        window.open(explorerUrl, '_blank');

                        // Reset form
                        setFormData({ name: '', symbol: '', decimals: 9, totalSupply: '', description: '', iconUrl: '' });
                        setPreviewUrl(null);

                        // Refresh balance
                        setTimeout(async () => {
                            try {
                                const balance = await suiClient.getBalance({
                                    owner: currentAccount.address,
                                });
                                setUserBalance(Number(balance.totalBalance) / Number(MIST_PER_SUI));
                            } catch (error) {
                                console.error('Error refreshing balance:', error);
                            }
                        }, 2000);
                    },
                    onError: (error) => {
                        setStatus({ type: 'error', message: `Transaction failed: ${error.message}` });
                    },
                }
            );
        } catch (error: any) {
            setStatus({ type: 'error', message: `Error: ${error.message}` });
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: name === 'decimals' ? parseInt(value) || 0 : value,
        }));
    };

    return (
        <div suppressHydrationWarning className="min-h-screen bg-[#0a0a0a] text-gray-100 font-sans selection:bg-primary-500 selection:text-white overflow-hidden relative">

            {/* Background Effects */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
                <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-primary-600/20 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-secondary-600/10 rounded-full blur-[120px]" />
            </div>

            <div className="relative z-10 flex flex-col items-center justify-center min-h-screen p-4 md:p-8">

                {/* Header Section */}
                <div className="text-center mb-10 max-w-2xl">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-400 text-xs font-medium mb-4 backdrop-blur-sm">
                        <Sparkles size={14} />
                        <span>SUI Network Token Standard</span>
                    </div>
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-200 to-gray-500 mb-4 tracking-tight">
                        Token Forge
                    </h1>
                    <p className="text-gray-400 text-lg">
                        Deploy native assets on the SUI blockchain. Fast, secure, and professional.
                    </p>
                </div>

                {/* Main Card */}
                <div className="w-full max-w-3xl bg-[#121212]/80 backdrop-blur-xl border border-white/5 rounded-3xl shadow-2xl overflow-hidden relative group">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary-500 via-purple-500 to-secondary-500 opacity-50" />

                    <div className="p-6 md:p-10">
                        {/* Connection Header */}
                        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 sm:gap-0 mb-8 pb-8 border-b border-white/5">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-secondary-600 flex items-center justify-center shadow-lg shadow-primary-500/20">
                                    <Coins size={20} className="text-white" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-white">SUI Creator</h3>
                                    <p className="text-xs text-gray-500">v2.0.0 Secure</p>
                                </div>
                            </div>
                            <ConnectButton className="!bg-white !text-black hover:!bg-gray-200 !font-semibold !rounded-xl !px-6 w-full sm:w-auto" />
                        </div>

                        {!currentAccount ? (
                            // EMPTY STATE: Connect Wallet
                            <div className="text-center py-12 md:py-16 flex flex-col items-center justify-center">
                                <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6 ring-1 ring-white/10">
                                    <Wallet size={32} className="text-gray-400" />
                                </div>
                                <h3 className="text-2xl font-bold text-white mb-2">Connect your Wallet</h3>
                                <p className="text-gray-400 max-w-sm mx-auto mb-8">
                                    To start creating tokens, you need to connect your SUI wallet to sign transactions.
                                </p>
                                <div className="transform sm:scale-110 w-full sm:w-auto">
                                    <ConnectButton className="!bg-gradient-to-r !from-primary-500 !to-secondary-500 !text-white !font-bold !rounded-xl !px-8 !py-4 !shadow-lg hover:!shadow-primary-500/25 !transition-all w-full sm:w-auto" />
                                </div>
                            </div>
                        ) : (
                            // FORM STATE
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Left Column: Image Upload */}
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-gray-300 ml-1">Token Icon</label>
                                        <div
                                            onClick={() => fileInputRef.current?.click()}
                                            className={`
                                                relative w-full aspect-square rounded-2xl border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center gap-3 group/upload overflow-hidden
                                                ${previewUrl ? 'border-primary-500/50 bg-primary-500/5' : 'border-white/10 hover:border-white/20 hover:bg-white/5'}
                                            `}
                                        >
                                            <input
                                                type="file"
                                                ref={fileInputRef}
                                                onChange={handleFileSelect}
                                                accept="image/jpeg,image/png,image/gif,image/webp"
                                                className="hidden"
                                            />

                                            {isUploading ? (
                                                <div className="flex flex-col items-center gap-2">
                                                    <Loader2 className="animate-spin text-primary-400" size={32} />
                                                    <span className="text-xs text-primary-400 font-medium">Uploading to IPFS...</span>
                                                </div>
                                            ) : previewUrl ? (
                                                <>
                                                    <img src={previewUrl} alt="Token Icon" className="w-full h-full object-cover" />
                                                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/upload:opacity-100 flex items-center justify-center transition-opacity">
                                                        <span className="text-white text-sm font-medium flex items-center gap-2">
                                                            <Upload size={16} /> Change
                                                        </span>
                                                    </div>
                                                </>
                                            ) : (
                                                <>
                                                    <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center group-hover/upload:scale-110 transition-transform">
                                                        <ImageIcon className="text-gray-400" size={24} />
                                                    </div>
                                                    <div className="text-center px-4">
                                                        <p className="text-sm text-gray-300 font-medium">Upload Logo</p>
                                                        <p className="text-xs text-gray-500 mt-1">JPG, PNG, GIF, WEBP (Max 5MB)</p>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    </div>

                                    {/* Right Column: Basic Info */}
                                    <div className="space-y-5">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-300 mb-1.5 ml-1">Token Name</label>
                                            <input
                                                type="text"
                                                name="name"
                                                value={formData.name}
                                                onChange={handleChange}
                                                placeholder="Bitcoin"
                                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-primary-500/50 focus:ring-1 focus:ring-primary-500/50 transition-all"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-300 mb-1.5 ml-1">Symbol</label>
                                            <input
                                                type="text"
                                                name="symbol"
                                                value={formData.symbol}
                                                onChange={handleChange}
                                                placeholder="BTC"
                                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-primary-500/50 focus:ring-1 focus:ring-primary-500/50 transition-all uppercase"
                                                required
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-300 mb-1.5 ml-1">Decimals</label>
                                                <input
                                                    type="number"
                                                    name="decimals"
                                                    value={formData.decimals}
                                                    onChange={handleChange}
                                                    min="0"
                                                    max="18"
                                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-primary-500/50 focus:ring-1 focus:ring-primary-500/50 transition-all"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-300 mb-1.5 ml-1">Total Supply</label>
                                                <input
                                                    type="text"
                                                    name="totalSupply"
                                                    value={formData.totalSupply}
                                                    onChange={handleChange}
                                                    placeholder="1000000"
                                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-primary-500/50 focus:ring-1 focus:ring-primary-500/50 transition-all"
                                                    required
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Full Width Description */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1.5 ml-1">Description</label>
                                    <textarea
                                        name="description"
                                        value={formData.description}
                                        onChange={handleChange}
                                        rows={3}
                                        placeholder="Describe your token here..."
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-primary-500/50 focus:ring-1 focus:ring-primary-500/50 transition-all resize-none"
                                    />
                                </div>

                                {/* Fee Info - Dynamic from API */}
                                <div className={`bg-gradient-to-r ${userBalance >= fees.totalRequired ? 'from-primary-900/20' : 'from-red-900/20'} to-transparent border ${userBalance >= fees.totalRequired ? 'border-primary-500/20' : 'border-red-500/20'} rounded-xl p-4`}>
                                    <div className="flex items-start gap-3 mb-3">
                                        <div className={`p-2 ${userBalance >= fees.totalRequired ? 'bg-primary-500/10' : 'bg-red-500/10'} rounded-lg`}>
                                            <Coins size={18} className={userBalance >= fees.totalRequired ? 'text-primary-400' : 'text-red-400'} />
                                        </div>
                                        <div className="text-sm flex-1">
                                            <p className="text-gray-200 font-medium">Service Fees</p>
                                            {isLoadingFees ? (
                                                <div className="flex items-center gap-2 mt-1">
                                                    <Loader2 size={14} className="animate-spin text-gray-400" />
                                                    <span className="text-gray-400">Loading fees...</span>
                                                </div>
                                            ) : (
                                                <p className="text-gray-300 font-semibold mt-0.5">
                                                    Total Fee: {fees.totalRequired.toFixed(2)} SUI
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                    <div className={`flex items-center gap-2 text-sm px-3 py-2 rounded-lg ${userBalance >= fees.totalRequired ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                                        <Wallet size={16} />
                                        <span className="font-medium">
                                            Your Balance: {userBalance.toFixed(4)} SUI
                                            {userBalance >= fees.totalRequired ? ' ✓' : ' - Insufficient'}
                                        </span>
                                    </div>
                                </div>

                                {/* Action Button */}
                                <button
                                    type="submit"
                                    disabled={isLoading || isUploading || isLoadingFees}
                                    className="relative w-full group overflow-hidden bg-white text-black font-bold py-4 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.01] hover:shadow-[0_0_20px_rgba(255,255,255,0.3)]"
                                >
                                    <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-gray-200/50 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />
                                    <span className="relative flex items-center justify-center gap-2">
                                        {isLoading ? (
                                            <>
                                                <Loader2 className="animate-spin" size={20} />
                                                Processing...
                                            </>
                                        ) : (
                                            <>
                                                Create Token
                                                <Sparkles size={18} className="text-primary-600" />
                                            </>
                                        )}
                                    </span>
                                </button>
                            </form>
                        )}
                    </div>

                    {/* Footer Status Bar */}
                    {status.message && (
                        <div className={`px-6 md:px-8 py-4 border-t ${status.type === 'success' ? 'bg-green-500/10 border-green-500/20 text-green-400' :
                            status.type === 'error' ? 'bg-red-500/10 border-red-500/20 text-red-400' :
                                'bg-blue-500/10 border-blue-500/20 text-blue-400'
                            } flex items-center gap-3 animate-in slide-in-from-bottom-2`}>
                            {status.type === 'success' ? <CheckCircle2 size={18} /> :
                                status.type === 'error' ? <AlertCircle size={18} /> :
                                    <Loader2 size={18} className="animate-spin" />}
                            <span className="text-sm font-medium break-words">{status.message}</span>
                        </div>
                    )}
                </div>

                {/* Footer Link */}
                <div className="mt-8 text-center text-gray-500 text-sm">
                    Powered by <a href="https://suilab.fun" target="_blank" rel="noopener noreferrer" className="text-gray-300 font-semibold hover:text-primary-400 transition-colors">SUI Lab</a>
                </div>
            </div>
        </div>
    );
}