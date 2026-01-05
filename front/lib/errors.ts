export class ApiError extends Error {
    constructor(
        message: string,
        public statusCode?: number,
        public details?: Record<string, unknown>
    ) {
        super(message)
        this.name = "ApiError"
    }
}

export class ValidationError extends ApiError {
    constructor(message: string, public fields?: Record<string, string[]>) {
        super(message, 400)
        this.name = "ValidationError"
    }
}

export class NetworkError extends ApiError {
    constructor(message: string = "Échec de la connexion réseau. Veuillez vérifier votre connexion internet.") {
        super(message, 0)
        this.name = "NetworkError"
    }
}

export function parseApiError(error: unknown): string {
    if (error instanceof ApiError) {
        return error.message
    }

    if (error instanceof Error) {
        if (error.message.includes("fetch")) {
            return "Impossible de se connecter au serveur. Veuillez réessayer."
        }
        return error.message
    }

    return "Une erreur inattendue s'est produite. Veuillez réessayer."
}

export function isNetworkError(error: unknown): boolean {
    return error instanceof NetworkError ||
        (error instanceof Error && error.message.toLowerCase().includes("network"))
}
