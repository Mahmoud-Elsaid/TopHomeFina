export interface DecodedToken {
    sub?: string;
    email?: string;
    roles?: string[];
    role?: string | string[];
    permissions?: string[];
    exp?: number;
    [key: string]: any;
}

export function parseJwt(token: string): DecodedToken | null {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
            window
                .atob(base64)
                .split('')
                .map(function (c) {
                    return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
                })
                .join('')
        );
        return JSON.parse(jsonPayload);
    } catch (e) {
        return null;
    }
}

export function getRolesFromToken(token: string): string[] {
    const decoded = parseJwt(token);
    if (!decoded) return [];

    // Claim type for Role can vary. Common OIDC is "role" or the Microsoft schema URI.
    const roleClaim =
        decoded['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ||
        decoded['role'] ||
        decoded['roles'];

    if (Array.isArray(roleClaim)) return roleClaim;
    if (typeof roleClaim === 'string') return [roleClaim];
    return [];
}
