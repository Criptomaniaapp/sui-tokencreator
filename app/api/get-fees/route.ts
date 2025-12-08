// app/api/get-fees/route.ts
import { NextResponse } from 'next/server';

// Fee cache to avoid excessive calls
let cachedFees: any = null;
let lastFetchTime = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export async function GET() {
    try {
        // If we have valid cache, return it
        const now = Date.now();
        if (cachedFees && (now - lastFetchTime) < CACHE_DURATION) {
            return NextResponse.json(cachedFees);
        }

        // Get DEV_FEE from environment (default 3 SUI)
        const DEV_FEE = parseFloat(process.env.DEV_FEE || '3');
        const PLATFORM_FEE = parseFloat(process.env.PLATFORM_FEE || '2');
        const NETWORK_FEE = parseFloat(process.env.NETWORK_FEE || '0.05');

        // Calculate total
        const totalRequired = PLATFORM_FEE + DEV_FEE + NETWORK_FEE;

        cachedFees = {
            success: true,
            platformFee: PLATFORM_FEE,
            devFee: DEV_FEE,
            estimatedNetworkFee: NETWORK_FEE,
            totalRequired: totalRequired,
        };

        lastFetchTime = now;
        return NextResponse.json(cachedFees);

    } catch (error: any) {
        console.error('Error in get-fees:', error);

        // Fallback in case of error
        return NextResponse.json({
            success: true,
            platformFee: 2,
            devFee: 3,
            estimatedNetworkFee: 0.05,
            totalRequired: 5.05,
        });
    }
}