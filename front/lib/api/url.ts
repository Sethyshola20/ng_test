import { ApiError, NetworkError, ValidationError } from "../errors"

interface URLData {
    id: number
    long_url: string
    short_code: string
    created_at: string
}

interface ErrorResponse {
    error?: string
    message?: string
    detail?: string
    long_url?: string[]
}

export async function shortenUrl(url: string): Promise<URLData> {
    try {
        const response = await fetch("http://localhost:4000/api/urls/", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ long_url: url }),
        })

        if (!response.ok) {
            const errorData: ErrorResponse = await response.json().catch(() => ({}))

            if (response.status === 400) {
                const message = errorData.long_url?.[0] || errorData.error || errorData.message || "URL invalide"
                throw new ValidationError(message)
            }

            if (response.status === 500) {
                throw new ApiError("Erreur serveur. Veuillez réessayer plus tard.", 500)
            }

            if (response.status === 503) {
                throw new ApiError("Service temporairement indisponible. Veuillez réessayer plus tard.", 503)
            }

            throw new ApiError(
                errorData.error || errorData.message || "Échec du raccourcissement de l'URL",
                response.status
            )
        }

        const data = await response.json()
        return data
    } catch (error) {
        if (error instanceof ApiError) {
            throw error
        }

        if (error instanceof TypeError && error.message.includes("fetch")) {
            throw new NetworkError()
        }

        throw new ApiError("Une erreur inattendue s'est produite lors du raccourcissement de l'URL")
    }
}

export async function copyToClipboard(text: string): Promise<void> {
    try {
        if (!navigator.clipboard) {
            throw new Error("API Presse-papiers non supportée")
        }
        await navigator.clipboard.writeText(text)
    } catch (error) {
        if (error instanceof Error && error.message.includes("non supportée")) {
            throw new ApiError("La copie dans le presse-papiers n'est pas supportée par votre navigateur")
        }
        throw new ApiError("Échec de la copie. Veuillez copier manuellement.")
    }
}
