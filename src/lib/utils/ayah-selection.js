export function getAyahsInRange(quran, range, search_word, settings, add_ayah_to_list) {
    if (!quran.length) return []

    let ayahs = []

    if (range.from.sura === range.to.sura) {
        return getSingleSurahAyahs(quran, range, ayahs, add_ayah_to_list)
    }

    return getMultiSurahAyahs(quran, range, ayahs, add_ayah_to_list)
}

function getSingleSurahAyahs(quran, range, ayahs, add_ayah_to_list) {
    const surah = quran[range.from.sura - 1]
    if (!surah) return []

    for (let i = range.from.ayah - 1; i < range.to.ayah; i++) {
        if (i < surah.ayahs.length) {
            add_ayah_to_list(ayahs, surah.ayahs[i], range.from.sura, surah.name, i + 1)
        }
    }
    return ayahs
}

function getMultiSurahAyahs(quran, range, ayahs, add_ayah_to_list) {
    const first_surah = quran[range.from.sura - 1]
    if (first_surah) {
        for (let i = range.from.ayah - 1; i < first_surah.ayahs.length; i++) {
            add_ayah_to_list(ayahs, first_surah.ayahs[i], range.from.sura, first_surah.name, i + 1)
        }
    }

    for (let s = range.from.sura + 1; s < range.to.sura; s++) {
        const surah = quran[s - 1]
        if (!surah) continue

        for (let i = 0; i < surah.ayahs.length; i++) {
            add_ayah_to_list(ayahs, surah.ayahs[i], s, surah.name, i + 1)
        }
    }

    const last_surah = quran[range.to.sura - 1]
    if (last_surah) {
        for (let i = 0; i < range.to.ayah; i++) {
            if (i < last_surah.ayahs.length) {
                add_ayah_to_list(ayahs, last_surah.ayahs[i], range.to.sura, last_surah.name, i + 1)
            }
        }
    }

    return ayahs
}

export function normalize_arabic(text) {
    return text.replace(/[َُِّْ]|ة|ى/g, char => (char === 'ة' ? 'ه' : char === 'ى' ? 'ي' : ''))
}

export function search_in_ayah(ayah_text, word) {
    if (!word) return true
    const normalized_ayah = normalize_arabic(ayah_text).toLowerCase()
    const normalized_word = normalize_arabic(word).toLowerCase()
    return normalized_ayah.includes(normalized_word)
}
