import { resolve } from 'path'
import { defineConfig } from 'vite'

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
    plugins: [inlineBundledCss()],
    build: {
        rollupOptions: {
            input: {
                spain: resolve(__dirname, 'index.html'),
                about: resolve(__dirname, 'about.html'),
                contact: resolve(__dirname, 'contact.html'),
                faq: resolve(__dirname, 'faq.html'),
                ingles: resolve(__dirname, 'en.html'),
                enAbout: resolve(__dirname, 'en/about.html'),
                enContact: resolve(__dirname, 'en/contact.html'),
                enFaq: resolve(__dirname, 'en/faq.html'),
            },
        },
    },
})
