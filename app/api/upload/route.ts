// app/api/upload/route.ts
import { NextResponse } from 'next/server';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

export async function POST(request: Request) {
    try {
        const data = await request.formData();
        const file: File | null = data.get('file') as unknown as File;

        if (!file) {
            return NextResponse.json(
                { success: false, error: 'No file received' },
                { status: 400 }
            );
        }

        // Validate file type
        if (!ALLOWED_TYPES.includes(file.type)) {
            return NextResponse.json(
                { success: false, error: 'Invalid file type. Only JPG, PNG, GIF, WEBP allowed' },
                { status: 400 }
            );
        }

        // Validate size
        if (file.size > MAX_FILE_SIZE) {
            return NextResponse.json(
                { success: false, error: 'File too large. Maximum size is 5MB' },
                { status: 400 }
            );
        }

        // Verify that Pinata keys are configured
        if (!process.env.PINATA_API_KEY || !process.env.PINATA_SECRET_API_KEY) {
            console.error('Pinata keys not configured');
            return NextResponse.json(
                { success: false, error: 'Upload service not configured' },
                { status: 500 }
            );
        }

        const buffer = Buffer.from(await file.arrayBuffer());
        const formData = new FormData();

        // Sanitize file name
        const sanitizedName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        const blob = new Blob([buffer], { type: file.type });
        formData.append('file', blob, sanitizedName);

        const res = await fetch('https://api.pinata.cloud/pinning/pinFileToIPFS', {
            method: 'POST',
            headers: {
                'pinata_api_key': process.env.PINATA_API_KEY,
                'pinata_secret_api_key': process.env.PINATA_SECRET_API_KEY,
            },
            body: formData,
        });

        const resData = await res.json();

        if (!res.ok) {
            console.error('Pinata error:', resData);
            throw new Error(resData.error || 'Failed to upload to IPFS');
        }

        return NextResponse.json({
            success: true,
            ipfsHash: resData.IpfsHash,
            url: `${process.env.NEXT_PUBLIC_GATEWAY_URL}${resData.IpfsHash}`
        });

    } catch (error: any) {
        console.error('Upload error:', error);
        return NextResponse.json(
            { success: false, error: error.message || 'Upload failed' },
            { status: 500 }
        );
    }
}