<svelte:head>
    <title>أدوات القرآن | أدوات نصية</title>
</svelte:head>

<div class="bg-card text-card-foreground rounded-lg border shadow-sm">
    {#if !quran_loaded}
        <div class="flex flex-col items-center justify-center space-y-4 p-6">
            <p class="text-muted-foreground text-center">
                لم يتم تحميل نص القرآن بعد. اضغط على الزر أدناه لتحميله.
            </p>
            <Button onclick={load_quran_text} disabled={$quran_loading} class="gap-2">
                {#if $quran_loading}
                    <Loader2 class="h-4 w-4 animate-spin" />
                {:else}
                    <Download class="h-4 w-4" />
                {/if}
            </Button>
        </div>
    {:else}
        <div class="grid grid-cols-1 gap-4 p-6 lg:gap-6 xl:grid-cols-2">
            <div class="[&>*]:bg-muted/30 space-y-3 *:rounded-lg *:border *:p-4 *:shadow-sm">
                <div class="flex items-center gap-2">
                    <AyahPicker
                        bind:value={picker_values.from}
                        textType={settings.display.textType}
                        onSelect={v => handleRangeChange('from', v)}
                    />

                    <AyahPicker
                        bind:value={picker_values.to}
                        textType={settings.display.textType}
                        onSelect={v => handleRangeChange('to', v)}
                    />
                </div>

                {#if extracted_words.length > 0}
                    <WordRangeSelector
                        bind:word_range
                        {extracted_words}
                        bind:show_highlighting={show_word_highlighting}
                    />
                {/if}

                <QuranDisplaySettings
                    bind:riwayat={settings.display.riwayat}
                    bind:text_type={settings.display.textType}
                    bind:quran_font={settings.display.font}
                    bind:font_size={settings.display.size}
                    bind:colors={settings.display.colors}
                    bind:copy_matched={settings.copy.matchedOnly}
                    bind:include_references={settings.copy.includeReferences}
                    bind:show_verse_numbers={settings.display.showVerseNumbers}
                    bind:bold_text={settings.display.boldText}
                    bind:word_spacing={settings.display.wordSpacing}
                    bind:prepend={settings.prepend}
                    bind:show_number_parentheses={settings.display.showNumberParentheses}
                    bind:show_ayah_symbol={settings.display.showAyahSymbol}
                    bind:ayah_separator={settings.display.ayahSeparator}
                    bind:layout_mode={settings.display.layoutMode}
                    {extracted_words}
                    {copy_word_range}
                    {search_word}
                    {selected_ayahs}
                    {riwayat_states}
                    {riwayat_names}
                    {font_names}
                    {copy_selected_text}
                />
            </div>

            <QuranAyahPreview
                {selected_ayahs}
                bind:from_sura={range.from.sura}
                bind:from_ayah={range.from.ayah}
                bind:to_sura={range.to.sura}
                bind:to_ayah={range.to.ayah}
                bind:from_value={picker_values.from}
                bind:to_value={picker_values.to}
                font_size={settings.display.size}
                quran_font={settings.display.font}
                colors={settings.display.colors}
                {search_word}
                include_references={settings.copy.includeReferences}
                bold_text={settings.display.boldText}
                word_spacing={settings.display.wordSpacing}
                show_verse_numbers={settings.display.showVerseNumbers}
                show_number_parentheses={settings.display.showNumberParentheses}
                show_ayah_symbol={settings.display.showAyahSymbol}
                ayah_separator={settings.display.ayahSeparator}
                layout_mode={settings.display.layoutMode}
                prepend={settings.prepend}
                {word_range}
                {extracted_words}
                word_highlighting={show_word_highlighting}
                {open_ayah_share}
            />
        </div>
    {/if}
</div>

<AyahShareDialog
    bind:is_open={show_ayah_share_dialog}
    surah_number={selected_ayah_for_share?.surah_number || 1}
    ayah_number={selected_ayah_for_share?.ayah_number || 1}
    ayah_text={selected_ayah_for_share?.clean_text || ''}
    font_family={settings.display.font}
/>

<script>
import {Download, Loader2} from '@lucide/svelte'
import * as kv from 'idb-keyval'
import {onMount} from 'svelte'

import {show_notification} from '~/App.svelte'
import AyahShareDialog from '~/components/AyahShareDialog.svelte'
import QuranAyahPreview from '~/components/QuranAyahPreview.svelte'
import QuranDisplaySettings from '~/components/QuranDisplaySettings.svelte'
import WordRangeSelector from '~/components/WordRangeSelector.svelte'
import {
    clean_quran_text,
    parse_quran_text,
    quran_error,
    quran_loading,
    quran_text,
    riwayat_config,
    SURAH_NAMES_AR,
    SURAH_VERSES_COUNT,
} from '~/stores/quranText.js'
import {Root as AyahPicker} from '$lib/components/ayah-picker/index.js'
import {Button} from '$lib/components/ui/button/index.js'
import {getAyahsInRange, search_in_ayah} from '$lib/utils/ayah-selection.js'
import {copyAsHtml, copyAsText, copyFormatters} from '$lib/utils/copy-formatters.js'
import {FONTS, getFontNames, getRiwayatFonts, RIWAYAT_NAMES} from '$lib/utils/font-config.js'
import {createRangeHandler} from '$lib/utils/range-helpers.js'
import {
    extractWordsFromAyahs,
    getWordRangeContext,
    getWordRangeText,
} from '$lib/utils/word-extraction.js'

const FONT_BASE_URL = 'https://qcore-files.slk.is/api/serve/quran/'
const loaded_fonts = new Set()

/** @param {string} fontKey */
async function ensure_font_loaded(fontKey) {
    if (typeof document === 'undefined' || loaded_fonts.has(fontKey)) return

    try {
        const fontConfig = FONTS[fontKey]
        if (!fontConfig?.url) return

        const url = fontConfig.url.startsWith('http')
            ? fontConfig.url
            : `${FONT_BASE_URL}${fontConfig.url}`

        const font = new FontFace(fontKey, `url(${url})`)
        await font.load()
        document.fonts.add(font)
        loaded_fonts.add(fontKey)
    } catch {
        loaded_fonts.add(fontKey)
    }
}

let quran_loaded = $state(false)
let parsed_quran = $state([])

let range = $state({
    from: {sura: 1, ayah: 1},
    to: {sura: 1, ayah: 7},
})

let picker_values = $state({
    from: {surah: 1, ayah: 1},
    to: {surah: 1, ayah: 7},
})

let search_word = $state('')

let settings = $state({
    display: {
        font: undefined,
        size: 24,
        showVerseNumbers: undefined,
        boldText: undefined,
        wordSpacing: 0,
        showNumberParentheses: undefined,
        showAyahSymbol: undefined,
        ayahSeparator: undefined,
        textType: undefined,
        riwayat: undefined,
        layoutMode: 'line',
        colors: {
            text: '#222222',
            stop: '#c8b26e',
            hizb: '#1e88e5',
            sajda: '#e53935',
        },
    },
    copy: {
        matchedOnly: undefined,
        includeReferences: undefined,
    },
    prepend: {
        qala: false,
        basmala: false,
        istiadha: false,
    },
})

const selected_ayahs = $derived(
    getAyahsInRange(parsed_quran, range, search_word, settings, add_ayah_to_list),
)

let word_range = $state({
    from_word_index: 0,
    to_word_index: 0,
})

let show_word_highlighting = $state(false)

const extracted_words = $derived(extractWordsFromAyahs(selected_ayahs))

const max_ayahs_derived = $derived({
    from: picker_values.from ? SURAH_VERSES_COUNT[picker_values.from.surah - 1] || 7 : 7,
    to: picker_values.to ? SURAH_VERSES_COUNT[picker_values.to.surah - 1] || 7 : 7,
})

let riwayatData = $state({
    hafs: [],
    warsh: [],
    shuba: [],
    qaloun: [],
    sousi: [],
    douri: [],
})

let riwayat_states = $state(
    Object.fromEntries(
        ['hafs', 'warsh', 'shuba', 'qaloun', 'sousi', 'douri'].map(name => [
            name,
            {loading: false, loaded: false, error: '', data: []},
        ]),
    ),
)

async function fetch_riwayat_data(riwayat_name) {
    const state = riwayat_states[riwayat_name]
    const config = riwayat_config[riwayat_name]

    if (state.loading || state.loaded) return

    try {
        state.loading = true
        state.error = ''
        const response = await fetch(config.url)
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`)

        const data = await response.json()
        riwayatData[riwayat_name] = data
        state.loaded = true
    } catch (error) {
        state.error = `${config.error_message}: ${error.message}`
    } finally {
        state.loading = false
    }
}

const riwayat_names = RIWAYAT_NAMES
const riwayat_fonts = getRiwayatFonts()
const font_names = getFontNames()

const handleRangeChange = createRangeHandler(range, picker_values, update_max_ayahs)

$effect(() => {
    const state = riwayat_states[settings.display.riwayat]
    if (state && !state.loaded && !state.loading && state.error === '')
        (async () => await fetch_riwayat_data(settings.display.riwayat))()

    if (riwayat_fonts[settings.display.riwayat])
        settings.display.font = riwayat_fonts[settings.display.riwayat]
})

$effect(() => {
    if (settings.display.font) ensure_font_loaded(settings.display.font)
})

let previous_words_length = $state(0)

$effect(() => {
    if (extracted_words.length !== previous_words_length) {
        if (extracted_words.length > 0) {
            word_range.from_word_index = 0
            word_range.to_word_index = extracted_words.length - 1
        } else {
            word_range.from_word_index = 0
            word_range.to_word_index = 0
        }
        previous_words_length = extracted_words.length
    }
})

onMount(async () => {
    const stored_state = await kv.get('quran_tools_state')
    if (stored_state) {
        range.from.sura = stored_state.from_sura || 1
        range.from.ayah = stored_state.from_ayah || 1
        range.to.sura = stored_state.to_sura || 1
        range.to.ayah = stored_state.to_ayah || 7
        search_word = stored_state.search_word || ''

        picker_values.from = {surah: range.from.sura, ayah: range.from.ayah}
        picker_values.to = {surah: range.to.sura, ayah: range.to.ayah}
    }

    const saved_display = await kv.get('display_settings')
    if (saved_display && typeof saved_display === 'object') {
        settings.display.riwayat = saved_display.riwayat || 'hafs'
        settings.display.textType = saved_display.text_type || 'uthmani'
        settings.display.font = saved_display.quran_font || 'uthmanic_hafs_v20'
        settings.display.size = saved_display.font_size || 24
        settings.copy.matchedOnly = saved_display.copy_matched ?? true
        settings.copy.includeReferences = saved_display.include_references ?? false
        settings.display.showVerseNumbers = saved_display.show_verse_numbers ?? true
        settings.display.boldText = saved_display.bold_text ?? false
        settings.display.wordSpacing = saved_display.word_spacing || 0
        settings.prepend = saved_display.prepend || settings.prepend
        settings.display.showNumberParentheses = saved_display.show_number_parentheses ?? false
        settings.display.showAyahSymbol = saved_display.show_ayah_symbol ?? false
        settings.display.ayahSeparator = saved_display.ayah_separator || ' '
        settings.display.layoutMode = saved_display.layout_mode || 'line'
        settings.display.colors = saved_display.colors || settings.display.colors
    } else {
        settings.display.riwayat = 'hafs'
        settings.display.textType = 'uthmani'
        settings.display.font = 'uthmanic_hafs_v20'
        settings.display.size = 24
        settings.copy.matchedOnly = true
        settings.copy.includeReferences = false
        settings.display.showVerseNumbers = true
        settings.display.boldText = false
        settings.display.wordSpacing = 0
        settings.display.showNumberParentheses = false
        settings.display.showAyahSymbol = false
        settings.display.ayahSeparator = ' '
        settings.display.layoutMode = 'line'
    }

    parsed_quran = SURAH_NAMES_AR.map((name, i) => ({
        name,
        ayahs: Array.from({length: SURAH_VERSES_COUNT[i]}, () => ({uthmani: '', imlaai: ''})),
    }))

    quran_loaded = true
    update_max_ayahs()
})

async function load_quran_text() {
    process_quran_text()
}

function process_quran_text() {
    if ($quran_text) {
        parsed_quran = parse_quran_text($quran_text)
        quran_loaded = true
        update_max_ayahs()
    }
}

function update_max_ayahs() {
    const max_from = parsed_quran[range.from.sura - 1]?.ayahs.length || max_ayahs_derived.from
    const max_to = parsed_quran[range.to.sura - 1]?.ayahs.length || max_ayahs_derived.to

    if (range.from.ayah > max_from) range.from.ayah = max_from
    if (range.to.ayah > max_to) range.to.ayah = max_to
}

function get_ayah_text(ayah, sura_num, ayah_num) {
    const data = riwayatData[settings.display.riwayat]
    if (data && data.length) {
        const riwayat_ayah = data.find(r => r.sura_no === sura_num && r.aya_no === ayah_num)
        if (riwayat_ayah) return clean_quran_text(riwayat_ayah.aya_text)
    }

    return clean_quran_text(settings.display.textType === 'uthmani' ? ayah.uthmani : ayah.imlaai)
}

function add_ayah_to_list(ayahs, ayah, sura_num, sura_name, ayah_num) {
    const ayah_text = get_ayah_text(ayah, sura_num, ayah_num)

    if (!search_word || !settings.copy.matchedOnly || search_in_ayah(ayah_text, search_word)) {
        ayahs.push({
            sura_num,
            surah_number: sura_num,
            sura_name,
            surah_name: sura_name,
            ayah_num,
            ayah_number: ayah_num,
            text: ayah_text,
        })
    }
}

async function copy_selected_text(format) {
    if (!selected_ayahs.length) return

    const formatter = copyFormatters[format]
    const content = formatter(selected_ayahs, settings)

    if (format === 'word') {
        await copyAsHtml(content)
        show_notification('تم نسخ النص بتنسيق Word', 'success')
    } else {
        await copyAsText(content)
        show_notification('تم نسخ النص', 'success')
    }
}

async function copy_word_range(format = 'plain') {
    if (!extracted_words.length) return

    const fromIndex = Math.max(0, Math.min(word_range.from_word_index, extracted_words.length - 1))
    const toIndex = Math.max(
        fromIndex,
        Math.min(word_range.to_word_index, extracted_words.length - 1),
    )

    const wordText = getWordRangeText(extracted_words, fromIndex, toIndex)
    if (!wordText) return

    const context = getWordRangeContext(extracted_words, fromIndex, toIndex)

    let content
    if (format === 'word' || format === 'html') {
        const wordRangeAyah = {
            text: wordText,
            ayah_num: context?.firstAyah?.ayah_num || 1,
            sura_name: context?.firstAyah?.sura_name || '',
        }
        content = copyFormatters[format]([wordRangeAyah], settings)
    } else content = copyFormatters.wordRange(wordText, context, settings)

    if (format === 'word') {
        await copyAsHtml(content)
        show_notification(`تم نسخ ${context?.wordCount || 0} كلمة بتنسيق Word`, 'success')
    } else {
        await copyAsText(content)
        show_notification(`تم نسخ ${context?.wordCount || 0} كلمة`, 'success')
    }
}

let show_ayah_share_dialog = $state(false)
let selected_ayah_for_share = $state(null)

/** @param {any} ayah */
function open_ayah_share(ayah) {
    selected_ayah_for_share = {
        surah_number: ayah.surah_number || ayah.sura_num,
        ayah_number: ayah.ayah_number || ayah.ayah_num,
        clean_text: clean_quran_text(ayah.text),
        surah_name: ayah.surah_name || ayah.sura_name,
    }
    show_ayah_share_dialog = true
}

$effect(() => {
    if ($quran_error) show_notification($quran_error, 'خطأ', 4000)
})

$effect(() => {
    if (range.from.sura && range.from.ayah && range.to.sura && range.to.ayah) {
        kv.set('quran_tools_state', {
            from_sura: range.from.sura,
            from_ayah: range.from.ayah,
            to_sura: range.to.sura,
            to_ayah: range.to.ayah,
            search_word,
        })
    }
})

$effect(() => {
    if (
        settings.display.riwayat &&
        settings.display.textType &&
        settings.display.font &&
        settings.display.colors
    ) {
        const display_data = {
            v: 1,
            colors: {
                text: settings.display.colors.text,
                stop: settings.display.colors.stop,
                hizb: settings.display.colors.hizb,
                sajda: settings.display.colors.sajda,
            },
            riwayat: settings.display.riwayat,
            text_type: settings.display.textType,
            quran_font: settings.display.font,
            font_size: settings.display.size,
            copy_matched: !!settings.copy.matchedOnly,
            include_references: !!settings.copy.includeReferences,
            show_verse_numbers: !!settings.display.showVerseNumbers,
            bold_text: !!settings.display.boldText,
            word_spacing: settings.display.wordSpacing,
            prepend: {
                qala: !!settings.prepend?.qala,
                basmala: !!settings.prepend?.basmala,
                istiadha: !!settings.prepend?.istiadha,
            },
            show_number_parentheses: !!settings.display.showNumberParentheses,
            show_ayah_symbol: !!settings.display.showAyahSymbol,
            ayah_separator: String(settings.display.ayahSeparator || ' '),
            layout_mode: settings.display.layoutMode || 'line',
        }
        kv.set('display_settings', display_data)
    }
})
</script>

<style>
@font-face {
    font-family: 'uthmanic_hafs_v20';
    src: url('https://qcore-files.slk.is/api/serve/quran/uthmanic_hafs_v20.ttf') format('truetype');
    font-display: swap;
}

@font-face {
    font-family: 'uthmanic_warsh_v21';
    src: url('https://qcore-files.slk.is/api/serve/quran/uthmanic_warsh_v21.ttf') format('truetype');
    font-display: swap;
}

@font-face {
    font-family: 'uthmanic_shuba_v20';
    src: url('https://qcore-files.slk.is/api/serve/quran/uthmanic_shuba_v20.ttf') format('truetype');
    font-display: swap;
}

@font-face {
    font-family: 'uthmanic_qaloun_v21';
    src: url('https://qcore-files.slk.is/api/serve/quran/uthmanic_qaloun_v21.ttf')
        format('truetype');
    font-display: swap;
}

@font-face {
    font-family: 'uthmanic_sousi_v20';
    src: url('https://qcore-files.slk.is/api/serve/quran/uthmanic_sousi_v20.ttf') format('truetype');
    font-display: swap;
}

@font-face {
    font-family: 'uthmanic_douri_v20';
    src: url('https://qcore-files.slk.is/api/serve/quran/uthmanic_douri_v20.ttf') format('truetype');
    font-display: swap;
}
</style>
