import { generateSecret, generateURI, verifySync } from 'otplib';
import QRCode from 'qrcode';

export const totpService = {
  /**
   * Generate a new base32 TOTP secret
   */
  generateSecret: (): string => {
    return generateSecret();
  },

  /**
   * Build OTPAuth URI for authenticator apps (Google Authenticator, 1Password, etc.)
   */
  generateKeyUri: (email: string, secret: string, issuer = 'Mediseba ERP'): string => {
    return generateURI({
      label: email,
      issuer,
      secret
    });
  },

  /**
   * Generate QR Code as Data URL from OTPAuth URI
   */
  generateQRCode: async (otpauthUrl: string): Promise<string> => {
    return QRCode.toDataURL(otpauthUrl, {
      errorCorrectionLevel: 'M',
      margin: 2,
      width: 240,
      color: {
        dark: '#111218',
        light: '#FFFFFF'
      }
    });
  },

  /**
   * Verify candidate 6-digit token against secret
   */
  verifyToken: (token: string, secret: string): boolean => {
    if (!token || !secret) return false;
    const sanitized = token.replace(/\s+/g, '').trim();
    try {
      const res = verifySync({ token: sanitized, secret });
      return !!res.valid;
    } catch (err) {
      console.warn('TOTP verification exception:', err);
      return false;
    }
  }
};
