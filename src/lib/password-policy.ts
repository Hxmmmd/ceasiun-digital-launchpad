export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

export function getPasswordPolicyStatus(password: string) {
    return {
        length: password.length >= PASSWORD_MIN_LENGTH,
        uppercase: /[A-Z]/.test(password),
        number: /\d/.test(password),
        symbol: /[\p{P}\p{S}]/u.test(password),
        maxLength: password.length <= PASSWORD_MAX_LENGTH,
    };
}

export function isPasswordPolicySatisfied(password: string) {
    const status = getPasswordPolicyStatus(password);
    return (
        status.length &&
        status.uppercase &&
        status.number &&
        status.symbol &&
        status.maxLength
    );
}

export const PASSWORD_POLICY_ERROR =
    "Use 8–128 characters with at least one capital letter, one number, and one symbol.";
