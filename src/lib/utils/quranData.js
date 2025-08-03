import {get} from 'svelte/store'

import {
    fetch_quran_text,
    normalize_arabic,
    parse_quran_text,
    quran_text,
    SURAH_NAMES_AR,
    SURAH_VERSES_COUNT,
} from '~/stores/quranText.js'

/** @typedef {{uthmani:string, imlaai:string}} ParsedAyah */
/** @typedef {{name:string, ayahs:ParsedAyah[]}} ParsedSurah */

/** @type {ParsedSurah[] | null} */
let _parsed_quran = null

/** @returns {Promise<ParsedSurah[]>} */
export async function ensure_parsed() {
    if (_parsed_quran) return _parsed_quran

    let raw = get(quran_text)

    if (!raw) {
        raw = await fetch_quran_text()
        if (!raw) throw new Error("Failed to load Qur'an text")
    }

    _parsed_quran = parse_quran_text(raw)
    return _parsed_quran
}

/** @param {number} surah_num @param {number} ayah_num  @param {{textType?:'uthmani'|'imlaai'}} [opts] */
export async function get_verse(surah_num, ayah_num, opts = {}) {
    const {textType = 'imlaai'} = opts
    const quran = await ensure_parsed()

    const surah = quran[surah_num - 1]
    if (!surah || !surah.ayahs[ayah_num - 1]) return null

    const ayah_obj = surah.ayahs[ayah_num - 1]
    const text = ayah_obj[textType] || ayah_obj.uthmani

    return {
        surah: surah_num,
        ayah: ayah_num,
        surah_name: surah.name,
        text,
    }
}

/** @param {string} query @param {{limit?:number, textType?:'uthmani'|'imlaai'|'both'}} [opts] @returns {Promise<Array<{surah:number,ayah:number,surah_name:string,snippet:string}>>} */
export async function search(query, opts = {}) {
    const {limit = 50, textType = 'imlaai'} = opts
    const cleaned_query = normalize_arabic(query).toLowerCase().trim()
    if (!cleaned_query) return []

    const quran = await ensure_parsed()
    const results = []

    /** @type {Array<'uthmani'|'imlaai'>} */
    const types_to_check = textType === 'both' ? ['uthmani', 'imlaai'] : [textType]

    outer: for (let s = 0; s < quran.length; s++) {
        const surah = quran[s]
        for (let a = 0; a < surah.ayahs.length; a++) {
            for (const t of types_to_check) {
                const verseText = surah.ayahs[a][t]
                if (normalize_arabic(verseText).includes(cleaned_query)) {
                    results.push({
                        surah: s + 1,
                        ayah: a + 1,
                        surah_name: surah.name,
                        snippet: verseText,
                    })
                    if (results.length >= limit) break outer
                    break
                }
            }
        }
    }

    return results
}

/** @param {number} surah_num */
export function surah_info(surah_num) {
    return {
        name: SURAH_NAMES_AR[surah_num - 1],
        verses: SURAH_VERSES_COUNT[surah_num - 1],
    }
}
