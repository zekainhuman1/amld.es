import { resolve } from 'path'
import { existsSync } from 'fs'
import { defineConfig } from 'vite'

/**
 * Емулює clean-URL рерайт із public/.htaccess у локальних серверах (npm run dev / preview),
 * щоб працювали /en, /about, /en/about, /contact, /faq та 404.html без .html у URL.
 */
function stripTrailingSlashes(pathname) {
    let end = pathname.length
    while (end > 1 && pathname[end - 1] === '/') {
        end -= 1
    }
    return pathname.slice(0, end) || '/'
}

function cleanUrlsDevMiddleware() {
    const rewriteHandler = (req, res, next) => {
        if (!req.url || req.method !== 'GET') return next()
        const [pathname, search = ''] = req.url.split('?')
        if (pathname.startsWith('/@') || pathname.startsWith('/src/') || pathname.startsWith('/node_modules/')) {
            return next()
        }
        const cleanPath = stripTrailingSlashes(pathname)
        if (cleanPath === '/' || pathname.includes('.')) return next()

        const candidate = resolve(__dirname, cleanPath.slice(1) + '.html')
        if (existsSync(candidate)) {
            req.url = `${cleanPath}.html${search ? '?' + search : ''}`
            return next()
        }

        const publicCandidate = resolve(__dirname, 'public', cleanPath.slice(1))
        if (existsSync(publicCandidate)) return next()

        res.statusCode = 404
        req.url = '/404.html'
        return next()
    }

    return {
        name: 'clean-urls-dev-middleware',
        configureServer(server) {
            server.middlewares.use(rewriteHandler)
        },
        configurePreviewServer(server) {
            server.middlewares.use((req, res, next) => {
                if (!req.url || req.method !== 'GET') return next()
                const [pathname, search = ''] = req.url.split('?')
                const cleanPath = stripTrailingSlashes(pathname)
                if (cleanPath === '/' || pathname.includes('.')) return next()

                const distHtml = resolve(__dirname, 'dist', cleanPath.slice(1) + '.html')
                if (existsSync(distHtml)) {
                    req.url = `${cleanPath}.html${search ? '?' + search : ''}`
                    return next()
                }
                const distFile = resolve(__dirname, 'dist', cleanPath.slice(1))
                if (existsSync(distFile)) return next()

                res.statusCode = 404
                req.url = '/404.html'
                return next()
            })
        },
    }
}

/**
 * Вбудовує зібраний CSS безпосередньо в HTML під час production-збірки,
 * щоб усунути render-blocking запит без дублювання стилів у вихідних HTML.
 */
function inlineBundledCss() {
    return {
        name: 'inline-bundled-css',
        apply: 'build',
        enforce: 'post',
        transformIndexHtml(html, ctx) {
            if (!ctx.bundle) return html

            let updatedHtml = html
            for (const [fileName, asset] of Object.entries(ctx.bundle)) {
                if (asset.type !== 'asset' || !fileName.endsWith('.css')) continue
                const escaped = fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
                const linkRe = new RegExp(`<link\\b[^>]*rel=["']stylesheet["'][^>]*href=["'][^"']*${escaped}["'][^>]*>\\s*`, 'i')
                if (linkRe.test(updatedHtml)) {
                    const css = typeof asset.source === 'string' ? asset.source : Buffer.from(asset.source).toString('utf-8')
                    updatedHtml = updatedHtml.replace(linkRe, () => `<style>${css}</style>\n  `)
                }
            }
            return updatedHtml
        },
        generateBundle(_, bundle) {
            for (const fileName of Object.keys(bundle)) {
                if (fileName.endsWith('.css')) {
                    delete bundle[fileName]
                }
            }
        }
    }
}

export default defineConfig({
    plugins: [cleanUrlsDevMiddleware(), inlineBundledCss()],
    build: {
        rollupOptions: {
            input: {
                spain: resolve(__dirname, 'index.html'),
                about: resolve(__dirname, 'about.html'),
                contact: resolve(__dirname, 'contact.html'),
                faq: resolve(__dirname, 'faq.html'),
                piscinas: resolve(__dirname, 'piscinas.html'),
                sueloRadiante: resolve(__dirname, 'suelo-radiante.html'),
                empresas: resolve(__dirname, 'empresas.html'),
                marbella: resolve(__dirname, 'marbella.html'),
                malaga: resolve(__dirname, 'malaga.html'),
                estepona: resolve(__dirname, 'estepona.html'),
                sotogrande: resolve(__dirname, 'sotogrande.html'),
                fuengirolaMijas: resolve(__dirname, 'fuengirola-mijas.html'),
                casos: resolve(__dirname, 'casos.html'),
                casosCubo: resolve(__dirname, 'casos/prueba-del-cubo-piscina.html'),
                casosSuelo: resolve(__dirname, 'casos/fuga-suelo-radiante-termografia.html'),
                casosInforme: resolve(__dirname, 'casos/informe-fuga-agua-seguro-acosol.html'),
                ingles: resolve(__dirname, 'en.html'),
                enAbout: resolve(__dirname, 'en/about.html'),
                enContact: resolve(__dirname, 'en/contact.html'),
                enFaq: resolve(__dirname, 'en/faq.html'),
                enPool: resolve(__dirname, 'en/pool-leak-detection.html'),
                enFloor: resolve(__dirname, 'en/underfloor-heating-leaks.html'),
                enCommercial: resolve(__dirname, 'en/commercial-b2b.html'),
                enMarbella: resolve(__dirname, 'en/marbella.html'),
                enMalaga: resolve(__dirname, 'en/malaga.html'),
                enEstepona: resolve(__dirname, 'en/estepona.html'),
                enSotogrande: resolve(__dirname, 'en/sotogrande.html'),
                enFuengirolaMijas: resolve(__dirname, 'en/fuengirola-mijas.html'),
                enCases: resolve(__dirname, 'en/cases.html'),
                enCasesBucket: resolve(__dirname, 'en/cases/pool-bucket-test.html'),
                enCasesThermal: resolve(__dirname, 'en/cases/underfloor-heating-thermal-imaging.html'),
                enCasesReport: resolve(__dirname, 'en/cases/water-leak-report-insurance-acosol.html'),
                ukrainian: resolve(__dirname, 'uk.html'),
                russian: resolve(__dirname, 'ru.html'),
                notFound: resolve(__dirname, '404.html'),
            },
        },
    },
})
