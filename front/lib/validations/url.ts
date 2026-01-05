import { z } from "zod"

export const urlFormSchema = z.object({
    url: z.string()
        .min(1, "L'URL est requise")
        .url("Veuillez entrer une URL valide")
        .refine((url) => url.startsWith("http://") || url.startsWith("https://"), {
            message: "L'URL doit commencer par http:// ou https://"
        })
})

export type UrlFormValues = z.infer<typeof urlFormSchema>
