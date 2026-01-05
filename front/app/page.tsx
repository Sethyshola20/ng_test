"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { urlFormSchema, type UrlFormValues } from "@/lib/validations/url"
import { shortenUrl, copyToClipboard } from "@/lib/api/url"
import { parseApiError, isNetworkError, ApiError } from "@/lib/errors"

interface URLData {
  id: number
  long_url: string
  short_code: string
  created_at: string
}

export default function Home() {
  const [shortenedData, setShortenedData] = useState<URLData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState("")

  const form = useForm<UrlFormValues>({
    resolver: zodResolver(urlFormSchema),
    defaultValues: {
      url: "",
    },
  })

  async function onSubmit(values: UrlFormValues) {
    setError("")
    setLoading(true)

    try {
      const data = await shortenUrl(values.url)
      setShortenedData(data)
      form.reset()
    } catch (err) {
      const errorMessage = parseApiError(err)

      if (isNetworkError(err)) {
        setError("Impossible de se connecter au serveur. Veuillez vérifier que le backend est en cours d'exécution.")
      } else if (err instanceof ApiError && err.statusCode === 400) {
        form.setError("url", {
          type: "manual",
          message: errorMessage
        })
      } else {
        setError(errorMessage)
      }

      console.error("Erreur lors du raccourcissement:", err)
    } finally {
      setLoading(false)
    }
  }

  async function handleCopy() {
    if (!shortenedData) return

    setCopyError("")

    try {
      const shortUrl = `http://localhost:4000/r/${shortenedData.short_code}/`
      await copyToClipboard(shortUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      const errorMessage = parseApiError(err)
      setCopyError(errorMessage)
      console.error("Erreur lors de la copie:", err)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Raccourcisseur d'URL</h1>
          <p className="text-gray-600">Collez une URL longue pour la raccourcir</p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="mb-6">
            <FormField
              control={form.control}
              name="url"
              render={({ field }) => (
                <FormItem>
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <FormControl>
                        <Input
                          placeholder="https://exemple.com/chemin/tres/long"
                          disabled={loading}
                          {...field}
                        />
                      </FormControl>
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {loading ? "..." : "Raccourcir"}
                    </button>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            {error && (
              <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-700 flex items-center gap-2">
                  <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <span>{error}</span>
                </p>
              </div>
            )}
          </form>
        </Form>

        {shortenedData && (
          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">URL raccourcie</h2>
            </div>

            <div className="flex items-center gap-2 bg-gray-50 p-4 rounded-lg mb-4">
              <a
                href={`http://localhost:4000/r/${shortenedData.short_code}/`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 text-blue-600 font-mono hover:underline break-all"
              >
                localhost:4000/r/{shortenedData.short_code}
              </a>
              <button
                onClick={handleCopy}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 active:bg-gray-400 font-medium text-sm transition-colors whitespace-nowrap"
              >
                {copied ? "Copié !" : "Copier"}
              </button>
            </div>

            {copyError && (
              <div className="mb-4 p-2 bg-yellow-50 border border-yellow-200 rounded">
                <p className="text-xs text-yellow-700">{copyError}</p>
              </div>
            )}

            <div className="pt-4 border-t border-gray-200">
              <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">URL originale</p>
              <p className="text-sm text-gray-700 break-all">{shortenedData.long_url}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
