import crypto from "crypto";

export function generateapikey() {
    const randomkey = crypto.randomBytes(24).toString('hex');
    const rawkey = `tg_${randomkey}`;
    const hashedkey = hashedkeyfunction(rawkey);

    return { rawkey, hashedkey };
}

export function hashedkeyfunction(rawkey: string): string{
    return crypto.createHash('sha256').update(rawkey).digest('hex');
}