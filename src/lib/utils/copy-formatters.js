import {to_arabic_numerals} from '~/stores/quranText.js'

function formatPlainAyah(ayah) {
    return ayah.text
}

function formatAyahHtml(ayah, settings, includeMargin = false) {
    let html = includeMargin ? '<p style="margin-bottom:1.2em;">' : '<p>'

    if (settings.display.showVerseNumbers)
        html += `<span style="color: #c8b26e; font-weight: bold;">﴿${to_arabic_numerals(ayah.ayah_num)}﴾</span> `

    html += ayah.text
    html += '</p>'
    return html
}

export function generateRangeReference(ayahs) {
    if (!ayahs.length) return ''

    const firstAyah = ayahs[0]
    const lastAyah = ayahs[ayahs.length - 1]

    if (firstAyah.sura_num === lastAyah.sura_num && firstAyah.ayah_num === lastAyah.ayah_num)
        return `${firstAyah.sura_name} ${to_arabic_numerals(firstAyah.ayah_num)}`

    if (firstAyah.sura_num === lastAyah.sura_num)
        return `${firstAyah.sura_name} ${to_arabic_numerals(firstAyah.ayah_num)}-${to_arabic_numerals(lastAyah.ayah_num)}`

    return `${firstAyah.sura_name} ${to_arabic_numerals(firstAyah.ayah_num)} - ${lastAyah.sura_name} ${to_arabic_numerals(lastAyah.ayah_num)}`
}

function wrapInDiv(content, settings, lineHeight = '1.8') {
    const fontFamily = `'${settings.display.font}', Kitab, Amiri, 'Noto Naskh Arabic', serif`
    return `<div dir="rtl" style="font-family: ${fontFamily} !important; line-height: ${lineHeight};">\n  ${content.join('\n  ')}\n</div>`
}

export const copyFormatters = {
    plain: (ayahs, settings) => {
        const content = ayahs.map(ayah => formatPlainAyah(ayah)).join('\n')
        if (settings.copy.includeReferences && ayahs.length > 0)
            return content + '\n' + generateRangeReference(ayahs)
        return content
    },

    word: (ayahs, settings) => {
        const ayahContent = ayahs.map(ayah => formatAyahHtml(ayah, settings, true))
        if (settings.copy.includeReferences && ayahs.length > 0)
            ayahContent.push(
                `<p style="margin-top: 1em; color: #666; font-size: 0.9em; text-align: center;">${generateRangeReference(ayahs)}</p>`,
            )

        return wrapInDiv(ayahContent, settings, '2')
    },

    html: (ayahs, settings) => {
        const ayahContent = ayahs.map(ayah => formatAyahHtml(ayah, settings))
        if (settings.copy.includeReferences && ayahs.length > 0)
            ayahContent.push(
                `<p style="color: #666; font-size: 0.9em; text-align: center;">${generateRangeReference(ayahs)}</p>`,
            )

        return wrapInDiv(ayahContent, settings)
    },

    wordRange: (wordText, context, settings) => {
        let content = wordText

        if (settings.prepend) {
            const prepends = []
            if (settings.prepend.qala) prepends.push('قال تعالى')
            if (settings.prepend.istiadha) prepends.push('أعوذ بالله من الشيطان الرجيم')
            if (settings.prepend.basmala) prepends.push('بسم الله الرحمن الرحيم')

            if (prepends.length > 0) content = prepends.join('\n') + '\n\n' + content
        }

        if (settings.copy.includeReferences && context) {
            if (context.spansMultipleAyahs)
                content += `\n\n${context.firstAyah.sura_name} ${to_arabic_numerals(context.firstAyah.ayah_num)} - ${context.lastAyah.sura_name} ${to_arabic_numerals(context.lastAyah.ayah_num)}`
            else
                content += `\n\n${context.firstAyah.sura_name} ${to_arabic_numerals(context.firstAyah.ayah_num)}`
        }

        return content
    },
}

export async function copyAsHtml(content) {
    if (navigator.clipboard && navigator.clipboard.write) {
        const blob = new Blob([content], {type: 'text/html'})
        const data = [new ClipboardItem({'text/html': blob})]
        await navigator.clipboard.write(data)
    } else await navigator.clipboard.writeText(content)
}

export async function copyAsText(content) {
    await navigator.clipboard.writeText(content)
}
