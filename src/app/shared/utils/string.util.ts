export class StringUtil {
    private constructor() {
    }

    public static hasText(str: string | null | undefined): str is string {
        return (str != null) && /\S/.test(str);
    }

    public static trim(str: string | null | undefined): string | null | undefined {
        if (str == null) {
            return null;
        }

        return str.trim();
    }

    public static textOr(str: string | null | undefined, defaultStr: string): string {
        if (str == null) {
            return defaultStr;
        }

        if (str.length <= 0) {
            return defaultStr;
        }

        const trimmedStr = str.trim();
        if (trimmedStr.length <= 0) {
            return defaultStr;
        }

        return trimmedStr;
    }

    public static textOrTrimmed(str: string | null | undefined, defaultStr: string): string {
        if (str == null) {
            return defaultStr.trim();
        }

        if (str.length <= 0) {
            return defaultStr.trim();
        }

        const trimmedStr = str.trim();
        if (trimmedStr.length <= 0) {
            return defaultStr.trim();
        }

        return trimmedStr;
    }
}
