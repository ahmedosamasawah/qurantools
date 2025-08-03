const MARKS_REGEX = /[۞۝﴿﴾٠١٢٣٤٥٦٧٨٩]/g

export function extractWordsFromAyahs(ayahs) {
    if (!ayahs || !Array.isArray(ayahs)) return []

    const words = []
    let globalIndex = 0

    ayahs.forEach(ayah => {
        if (!ayah?.text) return

        const ayahWords = ayah.text
            .split(/\s+/)
            .map(w => w.replace(MARKS_REGEX, ''))
            .filter(w => w.length > 0)

        ayahWords.forEach(word => {
            words.push({
                word,
                globalIndex,
                ayah: ayah,
            })
            globalIndex++
        })
    })

    return words
}

export function getWordRangeText(words, fromIndex, toIndex) {
    if (!words.length || fromIndex > toIndex) return ''
    return words
        .slice(fromIndex, toIndex + 1)
        .map(w => w.word)
        .join(' ')
}

export function getWordRangeContext(words, fromIndex, toIndex) {
    if (!words.length || fromIndex > toIndex) return null

    const firstWord = words[fromIndex]
    const lastWord = words[toIndex]

    return {
        firstAyah: firstWord.ayah,
        lastAyah: lastWord.ayah,
        spansMultipleAyahs: firstWord.ayah.ayah_num !== lastWord.ayah.ayah_num,
        wordCount: toIndex - fromIndex + 1,
    }
}

export function createGlobalHighlightHTML(
    ayahs,
    words,
    wordRange,
    searchWord,
    showVerseNumbers,
    ayahSeparator,
    showAyahSymbol,
    showNumberParentheses,
    toArabicNumerals,
) {
    if (!words.length || wordRange.from_word_index > wordRange.to_word_index) {
        return ayahs
            .map(ayah => {
                let text = ayah.text
                if (searchWord.trim()) {
                    const escaped = searchWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
                    text = text.replace(
                        new RegExp(`(${escaped})`, 'gi'),
                        '<span class="bg-yellow-200 text-black">$1</span>',
                    )
                }

                return showVerseNumbers
                    ? text +
                          ayahSeparator +
                          (showAyahSymbol ? '۝' : '') +
                          (showNumberParentheses
                              ? `(${toArabicNumerals(ayah.ayah_num)})`
                              : toArabicNumerals(ayah.ayah_num))
                    : text
            })
            .join(' ')
    }

    let completeTextParts = []
    let currentWordIndex = 0
    let highlightStart = -1
    let highlightEnd = -1

    ayahs.forEach((ayah, ayahIndex) => {
        const ayahText = ayah.text
        const textParts = ayahText.split(/(\s+)/)

        textParts.forEach(part => {
            if (part.trim() === '') {
                completeTextParts.push(part)
            } else {
                const cleanWord = part.replace(MARKS_REGEX, '')

                if (cleanWord.length > 0) {
                    if (currentWordIndex === wordRange.from_word_index) {
                        highlightStart = completeTextParts.length
                    }
                    if (currentWordIndex === wordRange.to_word_index) {
                        highlightEnd = completeTextParts.length
                    }
                    currentWordIndex++
                }

                completeTextParts.push(part)
            }
        })

        if (showVerseNumbers) {
            completeTextParts.push(
                ayahSeparator +
                    (showAyahSymbol ? '۝' : '') +
                    (showNumberParentheses
                        ? `(${toArabicNumerals(ayah.ayah_num)})`
                        : toArabicNumerals(ayah.ayah_num)),
            )
        }

        if (ayahIndex < ayahs.length - 1) completeTextParts.push(' ')
    })

    if (highlightStart === -1 || highlightEnd === -1) return completeTextParts.join('')

    let result = ''
    for (let i = 0; i < completeTextParts.length; i++) {
        if (i === highlightStart) {
            result += `<span class="bg-blue-200 text-blue-900 font-medium rounded px-1">`
        }

        result += completeTextParts[i]

        if (i === highlightEnd) {
            result += `</span>`
        }
    }

    if (searchWord.trim()) {
        const escaped = searchWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        result = result.replace(
            new RegExp(`(${escaped})`, 'gi'),
            '<span class="bg-yellow-200 text-black font-bold">$1</span>',
        )
    }

    return result
}
