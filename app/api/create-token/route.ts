// app/api/create-token/route.ts
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    try {
        const body = await request.json();

        // Server-side validations
        if (!body.name || !body.symbol || !body.totalSupply || !body.walletAddress) {
            return NextResponse.json(
                { success: false, error: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Validate wallet address format (SUI address format)
        if (!body.walletAddress.startsWith('0x') || body.walletAddress.length !== 66) {
            return NextResponse.json(
                { success: false, error: 'Invalid wallet address format' },
                { status: 400 }
            );
        }

        // Validate totalSupply size
        const supply = parseFloat(body.totalSupply);
        if (isNaN(supply) || supply <= 0) {
            return NextResponse.json(
                { success: false, error: 'Invalid total supply' },
                { status: 400 }
            );
        }

        // Validar decimals
        if (body.decimals < 0 || body.decimals > 18) {
            return NextResponse.json(
                { success: false, error: 'Decimals must be between 0 and 18' },
                { status: 400 }
            );
        }

        // Secure environment variables (only accessible on server)
        const API_ENDPOINT = process.env.API_ENDPOINT;
        const API_KEY = process.env.API_KEY;
        const DEV_WALLET = process.env.DEV_WALLET;
        const DEV_FEE = parseFloat(process.env.DEV_FEE || '0');

        if (!API_ENDPOINT) {
            console.error('API_ENDPOINT not configured');
            return NextResponse.json(
                { success: false, error: 'Service not configured' },
                { status: 500 }
            );
        }

        // Build the request body
        // IMPORTANT: We don't include platformFee here, your VPS API handles it
        const requestBody: any = {
            name: body.name,
            symbol: body.symbol,
            decimals: body.decimals,
            totalSupply: body.totalSupply,
            description: body.description || '',
            iconUrl: body.iconUrl || '',
            walletAddress: body.walletAddress,
            // platformFee: 2 SUI is handled by your VPS API
        };

        // Only add devFee if configured
        if (DEV_FEE > 0 && DEV_WALLET) {
            // Validate dev wallet format
            if (!DEV_WALLET.startsWith('0x') || DEV_WALLET.length !== 66) {
                console.error('Invalid DEV_WALLET format in environment');
                return NextResponse.json(
                    { success: false, error: 'Service configuration error' },
                    { status: 500 }
                );
            }

            requestBody.devFee = DEV_FEE;
            requestBody.devWallet = DEV_WALLET;
        }

        const headers: HeadersInit = {
            'Content-Type': 'application/json',
        };

        // Add API key if exists
        if (API_KEY) {
            headers['x-api-key'] = API_KEY;
        }

        // Call your VPS API
        const response = await fetch(API_ENDPOINT, {
            method: 'POST',
            headers,
            body: JSON.stringify(requestBody),
        });

        const data = await response.json();

        if (!response.ok) {
            console.error('VPS API Error:', {
                status: response.status,
                error: data.error || 'Unknown error'
            });

            return NextResponse.json(
                {
                    success: false,
                    error: data.error || 'Token creation failed'
                },
                { status: response.status }
            );
        }

        // Return your API response
        return NextResponse.json(data);

    } catch (error: any) {
        console.error('Internal error in create-token:', error);
        return NextResponse.json(
            {
                success: false,
                error: 'Internal server error. Please try again.'
            },
            { status: 500 }
        );
    }
}